"""Export a trained run to ONNX plus the model.json the API reads.

    python -m skin_ml.export --run-dir runs/latest --dest ../models/current
"""

from __future__ import annotations

import argparse
import hashlib
import json
import shutil
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import onnxruntime as ort
import pandas as pd
import torch
from PIL import Image

from .config import TrainConfig
from .labels import CLASSES
from .modeling import load_trained
from .preprocess import eval_preprocess

PARITY_IMAGES = 16

METRIC_KEYS = (
    "test_images",
    "accuracy",
    "balanced_accuracy",
    "macro_f1",
    "auc_macro",
    "melanoma_recall",
    "malignant",
    "ece",
    "per_class",
)


def _onnx_export(model: torch.nn.Module, dummy: torch.Tensor, path: Path, opset: int) -> None:
    kwargs = dict(
        input_names=["image"],
        output_names=["logits"],
        dynamic_axes={"image": {0: "batch"}, "logits": {0: "batch"}},
        opset_version=opset,
    )
    try:
        torch.onnx.export(model, (dummy,), str(path), dynamo=False, **kwargs)
    except TypeError:  # torch < 2.5 has no `dynamo` argument
        torch.onnx.export(model, (dummy,), str(path), **kwargs)


def _parity_inputs(run_dir: Path, cfg: TrainConfig, mean: list[float], std: list[float]) -> np.ndarray:
    """Inputs for the ONNX-vs-PyTorch check, shaped (n, 3, size, size) and preprocessed like the API.

    Real validation images when they are on disk. A trained network fed random noise produces
    extreme logits (±70) where harmless float differences grow to several units, so noise is
    never used; the fallback is smooth, image-like pseudo-photos.
    """
    splits_path = run_dir / "splits.csv"
    if splits_path.exists():
        splits = pd.read_csv(splits_path)
        paths = [p for p in splits.loc[splits["split"] == "val", "path"] if Path(p).exists()][:PARITY_IMAGES]
        if paths:
            arrays = []
            for path in paths:
                with Image.open(path) as img:
                    arrays.append(eval_preprocess(img, cfg.image_size, cfg.resize_size, mean, std))
            return np.stack(arrays)

    rng = np.random.default_rng(0)
    size = cfg.image_size
    base = rng.uniform(0.25, 0.85, size=(PARITY_IMAGES, 3, 1, 1))
    ramp = np.linspace(-0.1, 0.1, size)[None, None, None, :]
    pixels = np.clip(base + ramp + rng.normal(0, 0.03, size=(PARITY_IMAGES, 3, size, size)), 0, 1)
    normalized = (pixels - np.asarray(mean)[None, :, None, None]) / np.asarray(std)[None, :, None, None]
    return normalized.astype(np.float32)


def _softmax(logits: np.ndarray) -> np.ndarray:
    shifted = np.exp(logits - logits.max(axis=1, keepdims=True))
    return shifted / shifted.sum(axis=1, keepdims=True)


def _sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def export_run(run_dir: Path, dest: Path | None = None, opset: int = 17) -> Path:
    cfg = TrainConfig.load(run_dir / "config.json")
    extra = json.loads((run_dir / "config.json").read_text())
    calibration = json.loads((run_dir / "calibration.json").read_text())
    metrics_path = run_dir / "metrics.json"
    metrics = json.loads(metrics_path.read_text()) if metrics_path.exists() else None

    out = dest or run_dir / "export"
    out.mkdir(parents=True, exist_ok=True)
    onnx_path = out / "model.onnx"

    model = load_trained(run_dir, cfg, torch.device("cpu"))
    dummy = torch.randn(2, 3, cfg.image_size, cfg.image_size)
    _onnx_export(model, dummy, onnx_path, opset)

    # The exported graph must reproduce PyTorch's output on realistic inputs: the same top class,
    # probabilities within 1e-4, and logits within 1e-3 of their scale.
    inputs = _parity_inputs(run_dir, cfg, extra["mean"], extra["std"])
    with torch.no_grad():
        expected = model(torch.from_numpy(inputs)).numpy()
    session = ort.InferenceSession(str(onnx_path), providers=["CPUExecutionProvider"])
    actual = session.run(None, {"image": inputs})[0]
    max_diff = float(np.abs(expected - actual).max())
    prob_diff = float(np.abs(_softmax(expected) - _softmax(actual)).max())
    logit_tolerance = 1e-3 * max(1.0, float(np.abs(expected).max()))
    same_top = bool((expected.argmax(axis=1) == actual.argmax(axis=1)).all())
    if max_diff > logit_tolerance or prob_diff > 1e-4 or not same_top:
        raise RuntimeError(
            f"ONNX output differs from PyTorch on {len(inputs)} images: logits by {max_diff:.2e}, "
            f"probabilities by {prob_diff:.2e}, same top class: {same_top}"
        )

    sha = _sha256(onnx_path)
    created = datetime.now(timezone.utc)
    meta = {
        "version": f"{cfg.backbone.split('.')[0]}-{created:%Y%m%d}-{sha[:8]}",
        "backbone": cfg.backbone,
        "dev": False,
        "image_size": cfg.image_size,
        "resize_size": cfg.resize_size,
        "mean": extra["mean"],
        "std": extra["std"],
        "classes": list(CLASSES),
        "input_name": "image",
        "output_name": "logits",
        "temperature": calibration["temperature"],
        "tta_views": calibration["tta_views"],
        "trained_at": created.isoformat(timespec="seconds"),
        "sha256": sha,
        "metrics": {k: metrics[k] for k in METRIC_KEYS if k in metrics} if metrics else None,
    }
    (out / "model.json").write_text(json.dumps(meta, indent=2))
    if metrics_path.exists():
        shutil.copyfile(metrics_path, out / "metrics.json")

    size_mb = onnx_path.stat().st_size / 1e6
    print(
        f"\nExported {meta['version']} ({size_mb:.1f} MB; vs PyTorch on {len(inputs)} images: "
        f"logits {max_diff:.1e}, probabilities {prob_diff:.1e}) to {out}"
    )
    return out


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--run-dir", type=Path, required=True)
    parser.add_argument("--dest", type=Path, default=None, help="defaults to <run-dir>/export")
    parser.add_argument("--opset", type=int, default=17)
    args = parser.parse_args(argv)
    export_run(args.run_dir, args.dest, args.opset)


if __name__ == "__main__":
    main()

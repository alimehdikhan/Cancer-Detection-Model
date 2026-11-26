"""Download HAM10000.

The default source is Harvard Dataverse (doi:10.7910/DVN/DBW86T), the dataset's official
home, which needs no account. `--source kaggle` uses the Kaggle mirror instead and needs
Kaggle credentials (~/.kaggle/kaggle.json, or KAGGLE_USERNAME and KAGGLE_KEY).

    python -m skin_ml.download --data-dir data/ham10000
"""

from __future__ import annotations

import argparse
import shutil
import urllib.request
import zipfile
from pathlib import Path

DATAVERSE = "https://dataverse.harvard.edu/api/access/datafile/{}"
# Dataverse file ids for the HAM10000 metadata (served in its original CSV form) and images.
DATAVERSE_FILES = {
    "HAM10000_metadata.csv": "4338392?format=original",
    "HAM10000_images_part_1.zip": "3172585",
    "HAM10000_images_part_2.zip": "3172584",
}
KAGGLE_DATASET = "kmader/skin-cancer-mnist-ham10000"


def _fetch(url: str, dest: Path) -> None:
    tmp = dest.with_suffix(dest.suffix + ".part")
    request = urllib.request.Request(url, headers={"User-Agent": "skin-ml-downloader"})
    with urllib.request.urlopen(request, timeout=60) as response, tmp.open("wb") as f:
        shutil.copyfileobj(response, f, length=1 << 20)
    tmp.replace(dest)


def download_dataverse(data_dir: Path) -> None:
    for name, file_id in DATAVERSE_FILES.items():
        dest = data_dir / name
        if not dest.exists():
            print(f"Downloading {name} ...")
            _fetch(DATAVERSE.format(file_id), dest)
        if dest.suffix == ".zip":
            with zipfile.ZipFile(dest) as archive:
                archive.extractall(data_dir / dest.stem)
            dest.unlink()


def download_kaggle(data_dir: Path) -> None:
    try:
        from kaggle.api.kaggle_api_extended import KaggleApi

        api = KaggleApi()
        api.authenticate()
    except Exception as exc:  # the kaggle package raises several types when credentials are missing
        raise SystemExit(
            "Could not authenticate with Kaggle. Put kaggle.json in ~/.kaggle/ "
            f"or set KAGGLE_USERNAME and KAGGLE_KEY.\n({exc})"
        ) from exc
    print(f"Downloading {KAGGLE_DATASET} (~5 GB) ...")
    api.dataset_download_files(KAGGLE_DATASET, path=str(data_dir), unzip=True, quiet=False)


def download(data_dir: Path, source: str = "dataverse") -> None:
    if next(data_dir.rglob("HAM10000_metadata.csv"), None) is not None and next(data_dir.rglob("*.jpg"), None):
        print(f"HAM10000 already present in {data_dir}")
        return
    data_dir.mkdir(parents=True, exist_ok=True)
    print(f"Downloading HAM10000 (~2.8 GB) from {source} to {data_dir}")
    (download_kaggle if source == "kaggle" else download_dataverse)(data_dir)
    images = sum(1 for _ in data_dir.rglob("*.jpg"))
    print(f"Done: {images} images.")


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--data-dir", type=Path, default=Path("data/ham10000"))
    parser.add_argument("--source", choices=["dataverse", "kaggle"], default="dataverse")
    args = parser.parse_args(argv)
    download(args.data_dir, args.source)


if __name__ == "__main__":
    main()

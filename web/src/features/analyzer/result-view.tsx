import { FlaskConical, Info } from 'lucide-react'

import { CodeChip } from '@/components/layout/primitives'
import { NumberTicker } from '@/components/magic/number-ticker'
import { Badge } from '@/components/ui/badge'
import type { SessionPlate } from '@/hooks/useAnalyzer'
import { CATEGORY_LABEL, CATEGORY_STYLE, type Entry } from '@/lib/entries'
import { middleTruncate, milliseconds, percent } from '@/lib/format'
import type { PredictResponse } from '@/lib/types'
import { cn } from '@/lib/utils'

import {
  DEV_RESULT_MESSAGE,
  NEXT_STEPS,
  RISK_COPY,
  UNCERTAIN_MESSAGE,
  UNCERTAIN_STEPS,
  UNCERTAIN_TITLE,
} from './copy'

/**
 * One calm container for everything that should temper the reading: the development-model notice
 * and the "unsure" state. Renders nothing when neither applies.
 */
export function ResultNotice({ result }: { result: PredictResponse }) {
  if (!result.dev_model && !result.uncertain) return null
  return (
    <div className="rounded-2xl border border-caution/30 bg-caution-soft px-5 py-4 text-caution-text">
      <p className="text-sm font-medium">Read this result with care</p>
      <ul className="mt-2 flex flex-col gap-2">
        {result.dev_model ? (
          <li className="flex items-start gap-2 text-sm leading-relaxed">
            <FlaskConical className="mt-[3px] size-3.5 shrink-0" aria-hidden="true" />
            <span>{DEV_RESULT_MESSAGE}</span>
          </li>
        ) : null}
        {result.uncertain ? (
          <li className="flex items-start gap-2 text-sm leading-relaxed">
            <Info className="mt-[3px] size-3.5 shrink-0" aria-hidden="true" />
            <span>
              <strong className="font-medium">{UNCERTAIN_TITLE}.</strong> {UNCERTAIN_MESSAGE}
            </span>
          </li>
        ) : null}
      </ul>
    </div>
  )
}

export function RiskBanner({ risk }: { risk: PredictResponse['risk'] }) {
  const copy = RISK_COPY[risk.level]
  return (
    <div className={cn('rounded-2xl px-5 py-4', copy.tone)}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className="flex items-center gap-2 text-sm font-medium">
          <span aria-hidden="true" className={cn('size-2 rounded-full', copy.dot)} />
          {copy.label}
        </p>
        <p className="text-xs tabular opacity-90">{percent(risk.malignant_probability)} malignant or precancerous</p>
      </div>
      <p className="mt-2 text-sm leading-relaxed">{copy.advice}</p>
    </div>
  )
}

export function TopFinding({ result, className }: { result: PredictResponse; className?: string }) {
  const { top } = result
  const style = CATEGORY_STYLE[top.category]
  const runnerUp = [...result.predictions].sort((a, b) => b.probability - a.probability)[1]

  return (
    <div className={cn('flex flex-col', className)}>
      <p className="eyebrow">Most likely</p>
      <h3 className="mt-2 font-serif text-[2rem] leading-[1.08] font-[420] tracking-[-0.016em] text-balance text-fg">{top.name}</h3>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <CodeChip className={cn(style.soft, style.text, 'border-transparent')}>{top.code}</CodeChip>
        <Badge variant={style.badge}>{CATEGORY_LABEL[top.category]}</Badge>
      </div>
      <div className="mt-6 border-t border-line pt-5">
        <NumberTicker
          value={top.probability * 100}
          format={(n) => percent(n / 100)}
          startOnView={false}
          duration={1000}
          className="font-serif text-[3.5rem] leading-none font-[400] tracking-[-0.02em] text-fg tabular"
        />
        <p className="eyebrow mt-2">Confidence, calibrated</p>
        {runnerUp ? (
          <p className="mt-3 min-w-0 truncate text-sm text-fg-2">
            <span className="text-fg-3">Runner-up:</span> {runnerUp.name}{' '}
            <span className="font-mono text-xs tabular">{percent(runnerUp.probability)}</span>
          </p>
        ) : null}
      </div>
    </div>
  )
}

export function AboutType({ result, entries }: { result: PredictResponse; entries: Entry[] }) {
  const entry = entries.find((e) => e.code === result.top.code)
  return (
    <section aria-labelledby="about-type-title" className="border-t border-line pt-5">
      <h3 id="about-type-title" className="eyebrow">
        About this type
      </h3>
      <p className="mt-2 text-[0.9375rem] font-medium text-fg">
        {entry?.name ?? result.top.name}{' '}
        <span className="font-normal text-fg-3">· {CATEGORY_LABEL[result.top.category]}</span>
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-fg-2">{entry?.description}</p>
    </section>
  )
}

export function NextSteps({ result }: { result: PredictResponse }) {
  const steps = [...(result.uncertain ? UNCERTAIN_STEPS : []), ...NEXT_STEPS[result.risk.level]]
  return (
    <section aria-labelledby="next-steps-title" className="border-t border-line pt-5">
      <h3 id="next-steps-title" className="eyebrow">
        What to do next
      </h3>
      <ol className="mt-3 flex flex-col gap-2.5">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-3 text-sm leading-relaxed text-fg-2">
            <span aria-hidden="true" className="mt-0.5 font-mono text-[0.75rem] text-fg-3 tabular">
              {index + 1}.
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** Mono meta row: figure, model version, TTA views, cached or fresh, inference time. */
export function ResultMeta({
  plate,
  result,
  ttaViews,
  className,
}: {
  plate: SessionPlate
  result: PredictResponse
  ttaViews: number | null
  className?: string
}) {
  return (
    <p
      className={cn(
        'flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-fg-3 [&>span+span]:before:mr-2 [&>span+span]:before:text-line-strong [&>span+span]:before:content-["·"]',
        className,
      )}
    >
      <span className="font-medium text-fg-2">Fig. {plate.figure}</span>
      <span className="font-mono text-[0.75rem]" title={result.model_version}>
        {middleTruncate(result.model_version, 26)}
      </span>
      {ttaViews ? <span>TTA ×{ttaViews}</span> : null}
      <span>{result.cached ? 'Cached' : 'Fresh read'}</span>
      <span className="tabular">{milliseconds(result.inference_ms)}</span>
    </p>
  )
}

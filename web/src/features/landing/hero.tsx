import { ArrowRight, Gauge, Info, Lock, UserRoundX } from 'lucide-react'
import { useState } from 'react'
import type * as React from 'react'
import { Link } from 'react-router'

import { CodeChip, Container } from '@/components/layout/primitives'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useApp } from '@/hooks/app-context'
import { ANALYZE_PATH, type AnalyzeLocationState, analyzePrefetchProps } from '@/hooks/useGoToAnalyze'
import { CATEGORY_LABEL, CATEGORY_STYLE } from '@/lib/entries'
import { type ExampleImage, HERO } from '@/lib/example-images'
import { cn } from '@/lib/utils'

import { scrollToSection, TYPES_ID } from './anchors'
import { ExamplePicture, pickSrc, sourceLine, ViewfinderCorners } from './example-image'

/** Rendered width of the hero image: about half the 72rem container on desktop, at most 36rem below it. */
const HERO_SIZES = '(min-width: 1152px) 540px, (min-width: 1024px) 46vw, (min-width: 640px) 576px, calc(100vw - 32px)'

const TICKS = Array.from({ length: 48 }, (_, index) => index)

/** A dermatoscope's measuring reticle over the image: a still dial of ticks in white hairlines. */
function ScanRing() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="absolute inset-0 bg-radial from-transparent from-45% to-black/45" />
      <div className="absolute top-1/2 left-1/2 aspect-square h-[84%] -translate-x-1/2 -translate-y-1/2">
        <svg viewBox="0 0 200 200" className="absolute inset-0 size-full overflow-visible text-white">
          <circle cx="100" cy="100" r="99" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="0.6" />
          <circle
            cx="100"
            cy="100"
            r="74"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="0.6"
            strokeDasharray="0.6 3.4"
          />
          {TICKS.map((tick) => {
            const major = tick % 12 === 0
            const angle = (tick / TICKS.length) * Math.PI * 2
            const inner = major ? 90 : 95
            return (
              <line
                key={tick}
                x1={(100 + Math.cos(angle) * inner).toFixed(2)}
                y1={(100 + Math.sin(angle) * inner).toFixed(2)}
                x2={(100 + Math.cos(angle) * 99).toFixed(2)}
                y2={(100 + Math.sin(angle) * 99).toFixed(2)}
                stroke="currentColor"
                strokeOpacity={major ? 0.7 : 0.3}
                strokeWidth={major ? 0.9 : 0.6}
              />
            )
          })}
        </svg>
      </div>
    </div>
  )
}

/** The honest caption that floats over the image: the archive's confirmed diagnosis, never a model output. */
function GroundTruthCard({ image }: { image: ExampleImage }) {
  const { entries } = useApp()
  const entry = entries.find((item) => item.code === image.code)
  const style = entry ? CATEGORY_STYLE[entry.category] : null

  return (
    <div
      className={cn(
        'relative z-10 mx-4 -mt-10 rounded-2xl border border-line-strong bg-surface/95 p-5 shadow-[0_32px_64px_-32px_rgb(0_0_0/0.45),0_2px_6px_-2px_rgb(0_0_0/0.08)] backdrop-blur-md sm:mx-8 sm:-mt-12',
        'lg:absolute lg:-bottom-12 lg:-left-14 lg:mx-0 lg:mt-0 lg:w-[18.75rem] xl:-left-20',
      )}
      aria-live="polite"
    >
      <p className="eyebrow">
        Ground truth<span className="sr-only">:</span>
      </p>
      <p className="mt-2 text-[1.0625rem] leading-snug font-medium tracking-[-0.012em] text-fg">
        {image.diagnosis ?? 'Unknown diagnosis'}
        {image.confirmType ? <span className="font-normal text-fg-2"> ({image.confirmType})</span> : null}
        {image.sourceId ? <span className="sr-only">, {image.sourceId}</span> : null}
      </p>
      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
        {entry && style ? (
          <>
            <CodeChip className={cn(style.soft, style.text, 'border-transparent')}>{entry.code}</CodeChip>
            <Badge variant={style.badge}>{CATEGORY_LABEL[entry.category]}</Badge>
          </>
        ) : null}
        {image.sourceId ? (
          <span aria-hidden="true" className="caption ml-auto">
            {image.sourceId}
          </span>
        ) : null}
      </div>
      <p className="mt-4 border-t border-line pt-3 text-[0.8125rem] leading-[1.45] tracking-[0.005em] text-pretty text-fg-3">
        Diagnosis confirmed by the archive, not a model output. {sourceLine(image)}.
      </p>
    </div>
  )
}

/**
 * The hero composition: a real dermoscopy image framed as an atlas plate on a short stack of
 * plates, a still reticle, a filmstrip to switch cases, and the ground-truth card.
 */
function HeroVisual() {
  const [index, setIndex] = useState(0)
  const image = HERO[index] ?? HERO[0]

  if (!image) return null

  return (
    <div className="relative mx-auto w-full max-w-xl pt-6 lg:max-w-none">
      {/* Two plates peeking out above the frame: a stack of cases, for depth. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 bottom-10 rounded-2xl border border-line bg-surface/50"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-5 top-3 bottom-6 rounded-2xl border border-line bg-surface/80"
      />

      <figure className="relative m-0 overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-[0_32px_64px_-36px_rgb(0_0_0/0.4),0_8px_16px_-12px_rgb(0_0_0/0.1)] dark:shadow-[inset_0_1px_0_0_var(--highlight),0_32px_64px_-36px_rgb(0_0_0/0.8)]">
        <figcaption className="flex h-11 items-center justify-between gap-3 border-b border-line px-4">
          <span className="caption min-w-0 truncate">
            <span className="text-fg-2">Fig. {index + 1}</span> · Dermoscopy, ISIC Archive
          </span>
          <span className="caption shrink-0">
            {index + 1} of {HERO.length}
          </span>
        </figcaption>
        <div className="relative aspect-[4/3] overflow-hidden bg-viewer lg:aspect-[5/4]">
          <ExamplePicture
            key={image.id}
            image={image}
            sizes={HERO_SIZES}
            prefer="hero"
            priority={index === 0}
            className="absolute inset-0 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-500"
          />
          <ScanRing />
          <ViewfinderCorners inset="md" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 ring-1 ring-white/10 ring-inset" />

          {HERO.length > 1 ? (
            <div role="group" aria-label="Example images" className="absolute top-4 right-4 flex flex-col gap-2">
              {HERO.map((item, itemIndex) => {
                const active = itemIndex === index
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    aria-label={`Example ${itemIndex + 1}: ${item.diagnosis ?? item.alt}`}
                    onClick={() => setIndex(itemIndex)}
                    className={cn(
                      'relative size-11 overflow-hidden rounded-[8px] border bg-viewer transition-[opacity,border-color,transform] duration-200 ease-out active:scale-[0.96]',
                      active ? 'border-white/90 opacity-100' : 'border-white/30 opacity-70 hover:border-white/60 hover:opacity-100',
                    )}
                  >
                    <img
                      src={pickSrc(item, 'thumb')}
                      width={item.width}
                      height={item.height}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="size-full object-cover select-none"
                    />
                  </button>
                )
              })}
            </div>
          ) : null}
        </div>
      </figure>

      <GroundTruthCard image={image} />
    </div>
  )
}

/** Short, true statements under the calls to action. No numbers the API did not send. */
const TRUST = [
  { icon: Lock, label: 'Photos never stored' },
  { icon: Gauge, label: 'Says how sure it is' },
  { icon: UserRoundX, label: 'No account needed' },
] as const

/**
 * Landing hero: fills the first screen on desktop. The promise in the display serif, a short
 * subline, two calls to action and three trust facts on the left; a real dermoscopy plate on the
 * right; an honest note about the images along the bottom edge.
 */
export function LandingHero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-x-clip">
      <Container className="flex flex-col lg:min-h-[max(40rem,calc(100svh-6.5rem))]">
        <div className="grid flex-1 items-center gap-y-20 pt-14 pb-20 sm:pt-20 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:gap-x-16 lg:py-16 xl:gap-x-20">
          <div className="flex min-w-0 flex-col items-start">
            <p className="eyebrow animate-rise">
              Research preview<span className="hidden sm:inline"> · seven lesion types · HAM10000</span>
            </p>
            <h1
              id="hero-title"
              className="mt-5 font-serif text-[clamp(3rem,1.3rem+4.9vw,5.25rem)] leading-[1] font-[420] tracking-[-0.024em] text-balance text-fg animate-rise [animation-delay:60ms] sm:mt-6"
            >
              A second look at a skin spot, <span className="text-fg-3">in seconds</span>
            </h1>
            <p className="mt-6 max-w-[33rem] text-[1.1875rem] leading-[1.45] tracking-[-0.01em] text-pretty text-fg-2 animate-rise [animation-delay:120ms] sm:mt-8 lg:text-[1.3125rem] lg:leading-[1.43]">
              Upload a close-up photo. A calibrated model ranks seven lesion types, says how sure it is, and suggests what to
              do next. It is not a diagnosis.
            </p>
            <div className="mt-10 grid w-full gap-3 animate-rise [animation-delay:180ms] sm:flex sm:w-auto sm:flex-wrap sm:gap-4">
              <Button size="lg" asChild className="h-12 px-7 text-[1.0625rem] has-[>svg]:px-6">
                <Link to={ANALYZE_PATH} state={{ focusDropzone: true } satisfies AnalyzeLocationState} {...analyzePrefetchProps}>
                  Analyze a photo
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="h-12 bg-surface/70 px-7 text-[1.0625rem]">
                <a href={`#${TYPES_ID}`} onClick={(event: React.MouseEvent<HTMLAnchorElement>) => scrollToSection(event, TYPES_ID)}>
                  See the seven types
                </a>
              </Button>
            </div>
            <ul
              aria-label="At a glance"
              className="mt-12 flex w-full max-w-[33rem] flex-wrap gap-x-5 gap-y-3 border-t border-line pt-6 text-[0.8125rem] leading-5 tracking-[0.01em] text-fg-2 animate-rise [animation-delay:240ms]"
            >
              {TRUST.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2 whitespace-nowrap">
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-fg-3" strokeWidth={1.5} />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          <div className="min-w-0 animate-rise [animation-delay:120ms] lg:pb-8 lg:pl-6">
            <HeroVisual />
          </div>
        </div>

        <div className="border-t border-line pt-6 pb-10 lg:pb-8">
          <p className="flex max-w-2xl items-start gap-2 text-[0.8125rem] leading-[1.5] tracking-[0.005em] text-pretty text-fg-3">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            <span>
              The images on this page are real dermoscopy from the ISIC Archive, shown with the diagnosis the archive
              confirmed. No result on them comes from this model.
            </span>
          </p>
        </div>
      </Container>
    </section>
  )
}

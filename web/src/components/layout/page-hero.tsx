import type * as React from 'react'

import { cn } from '@/lib/utils'

import { Container, Eyebrow } from './primitives'

export interface PageHeroProps {
  /** Quiet label above the title. */
  eyebrow: React.ReactNode
  /** The page's single h1. */
  title: React.ReactNode
  description?: React.ReactNode
  /** Actions or meta under the description. */
  children?: React.ReactNode
  /** Right-hand panel on large screens; stacks under the text on small screens. */
  aside?: React.ReactNode
  className?: string
}

const delay = (ms: number): React.CSSProperties => ({ animationDelay: `${ms}ms` })

/**
 * Header band shared by the secondary pages: a quiet label, the display-serif h1 and a lead, on
 * the plain canvas. Elements rise in once (instant under reduced motion).
 */
export function PageHero({ eyebrow, title, description, children, aside, className }: PageHeroProps) {
  return (
    <section aria-labelledby="page-title" className={cn('relative isolate border-b border-line', className)}>
      <Container
        className={cn(
          'grid gap-12 pt-16 pb-14 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-20',
          aside ? 'lg:grid-cols-12 lg:items-center lg:gap-10' : undefined,
        )}
      >
        <div className={cn('flex min-w-0 flex-col items-start gap-5', aside ? 'lg:col-span-7' : 'max-w-3xl')}>
          <Eyebrow className="animate-rise">{eyebrow}</Eyebrow>
          <h1 id="page-title" className="animate-rise text-display text-balance text-fg" style={delay(60)}>
            {title}
          </h1>
          {description ? (
            <p className="animate-rise max-w-[60ch] text-lg leading-relaxed text-pretty text-fg-2" style={delay(120)}>
              {description}
            </p>
          ) : null}
          {children ? (
            <div className="animate-rise w-full pt-1" style={delay(180)}>
              {children}
            </div>
          ) : null}
        </div>
        {aside ? (
          <div className="animate-rise min-w-0 lg:col-span-5" style={delay(220)}>
            {aside}
          </div>
        ) : null}
      </Container>
    </section>
  )
}

import type * as React from 'react'

import { cn } from '@/lib/utils'

/** Page container: max 72rem, 16px gutters on phones, 24px on sm, 32px on lg. */
export function Container({ className, ...props }: React.ComponentProps<'div'>) {
  return <div className={cn('mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8', className)} {...props} />
}

export interface SectionProps extends React.ComponentProps<'section'> {
  /** Vertical rhythm. 'default' = 80 / 96 / 144px, 'tight' = 56 / 80px, 'none' = no padding. */
  spacing?: 'default' | 'tight' | 'none'
  /** Hairline top border. Default false. */
  bordered?: boolean
  /** Wrap children in <Container>. Default true. */
  contained?: boolean
}

/** A page section with consistent spacing; pass id + aria-labelledby for landmarks. */
export function Section({ spacing = 'default', bordered = false, contained = true, className, children, ...props }: SectionProps) {
  return (
    <section
      className={cn(
        'relative', // anchor offset: html scroll-padding-top in index.css (= the header height)
        spacing === 'default' && 'py-20 sm:py-24 lg:py-36',
        spacing === 'tight' && 'py-14 lg:py-20',
        bordered && 'border-t border-line',
        className,
      )}
      {...props}
    >
      {contained ? <Container>{children}</Container> : children}
    </section>
  )
}

export interface SectionHeaderProps {
  /** Short sentence-case label above the title. */
  eyebrow?: React.ReactNode
  title: React.ReactNode
  /** id for the <h2>, to pair with the section's aria-labelledby. */
  titleId?: string
  description?: React.ReactNode
  align?: 'left' | 'center'
  /** Heading level. Default 2. */
  as?: 'h1' | 'h2'
  className?: string
}

/** Eyebrow + H2 (text-h2) + optional lead paragraph. */
export function SectionHeader({ eyebrow, title, titleId, description, align = 'left', as = 'h2', className }: SectionHeaderProps) {
  const Heading = as
  return (
    <div className={cn('flex max-w-2xl flex-col gap-4', align === 'center' && 'mx-auto items-center text-center', className)}>
      {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
      <Heading id={titleId} className={cn(as === 'h1' ? 'text-display' : 'text-h2', 'text-fg')}>
        {title}
      </Heading>
      {description ? <p className="mt-1 max-w-[36em] text-lg text-pretty text-fg-2 sm:text-xl">{description}</p> : null}
    </div>
  )
}

/** Quiet sentence-case label above a page title, e.g. "Model card". Text only, no pill. */
export function Eyebrow({ className, ...props }: React.ComponentProps<'span'>) {
  return <span className={cn('eyebrow inline-flex items-center gap-2', className)} {...props} />
}

/** Small mono code chip, written the way the dataset writes it, e.g. "mel". Pass a category soft/text class for colour. */
export function CodeChip({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center rounded-[6px] border border-line bg-surface-2 px-1.5 font-mono text-[0.75rem] leading-none font-medium text-fg-2 lowercase',
        className,
      )}
      {...props}
    />
  )
}

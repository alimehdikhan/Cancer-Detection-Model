import type * as React from 'react'

import { cn } from '@/lib/utils'

export interface SpotlightCardProps extends React.ComponentProps<'div'> {
  /** Render as another element, e.g. 'article' or 'li'. Default 'div'. */
  as?: 'div' | 'article' | 'li' | 'section'
}

/**
 * The standard content card: hairline border, 14px radius, surface fill, and a quiet border
 * step on hover. (It used to carry a pointer-following light; the name stays for its callers.)
 */
export function SpotlightCard({ as = 'div', className, ...props }: SpotlightCardProps) {
  const Comp = as as 'div'
  return (
    <Comp
      className={cn(
        'relative overflow-hidden rounded-xl border border-line bg-surface p-6 shadow-xs transition-colors duration-200 hover:border-line-strong dark:shadow-[inset_0_1px_0_0_var(--highlight)]',
        className,
      )}
      {...props}
    />
  )
}

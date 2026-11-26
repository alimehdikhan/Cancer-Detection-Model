import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type * as React from 'react'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-sm font-medium tracking-[-0.006em] transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150 ease-snappy outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 active:scale-[0.97] motion-reduce:active:scale-100 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:last-child:not(:first-child)]:transition-transform [&_svg:last-child:not(:first-child)]:duration-200 [&_svg:last-child:not(:first-child)]:ease-snappy",
  {
    variants: {
      variant: {
        default:
          'bg-primary text-primary-foreground shadow-[0_1px_2px_0_oklch(0.2_0.01_270/0.2),inset_0_1px_0_0_oklch(1_0_0/0.16)] hover:bg-[color-mix(in_oklab,var(--primary)_86%,var(--canvas))] dark:shadow-[inset_0_-1px_0_0_oklch(0_0_0/0.12)] motion-safe:hover:[&_svg:last-child:not(:first-child)]:translate-x-0.5',
        brand:
          'bg-brand text-on-inverse shadow-[0_1px_2px_0_oklch(0.2_0.01_270/0.18),inset_0_1px_0_0_oklch(1_0_0/0.18)] hover:bg-brand/90 dark:text-on-inverse',
        outline:
          'border border-line-strong bg-surface text-fg shadow-xs hover:border-fg-3/40 hover:bg-surface-2 dark:shadow-[inset_0_1px_0_0_var(--highlight)]',
        secondary: 'bg-surface-2 text-fg hover:bg-surface-2/70',
        ghost: 'text-fg-2 hover:bg-surface-2 hover:text-fg',
        link: 'text-brand underline-offset-4 hover:underline',
        destructive: 'bg-caution-soft text-caution-text hover:bg-caution-soft/80',
      },
      size: {
        default: 'h-10 px-4.5 has-[>svg]:px-4',
        sm: 'h-9 gap-1.5 px-3.5 has-[>svg]:px-3',
        lg: 'h-12 rounded-[12px] px-6 text-base has-[>svg]:px-5',
        icon: 'size-10',
        'icon-sm': 'size-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : 'button'
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />
}

export { Button, buttonVariants }

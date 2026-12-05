import { cva } from 'class-variance-authority'
import * as React from 'react'

import type { BadgeProps } from '#ui/types/interfaces/ui'
import { STATUS_TONE } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'

const badgeVariants = cva(
  'select-none inline-flex items-center rounded-full border bg-transparent px-2.5 py-0.5 text-xs font-semibold transition-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'border-foreground/25 text-foreground',
        secondary: 'border-foreground/25 text-muted-foreground',
        destructive: 'border-rose-500/40 text-rose-700 dark:text-rose-400',
        outline: 'border-foreground/25 text-foreground',
        outlineGood: 'border-emerald-500/40 text-emerald-700 dark:text-emerald-400',
        outlineWarn: 'border-amber-500/40 text-amber-700 dark:text-amber-500',
        outlineBad: 'border-rose-500/40 text-rose-700 dark:text-rose-400',
        outlineMuted: 'border-foreground/25 text-muted-foreground',
        important: 'border-amber-500/40 text-amber-700 dark:text-amber-500',
        promotions: 'border-red-500/40 text-red-700 dark:text-red-500',
        personal: 'border-green-500/40 text-green-700 dark:text-green-500',
        updates: 'border-purple-500/40 text-purple-700 dark:text-purple-500',
        social: 'border-sky-500/40 text-sky-700 dark:text-sky-400',
        forums: 'border-blue-500/40 text-blue-500 dark:text-blue-400',
        work: 'border-foreground/25 text-foreground',
        notes: 'border-amber-500/40 text-amber-700 dark:text-amber-400',
        starred: 'border-yellow-500/50 text-yellow-600 dark:text-yellow-500',
        neutral: 'border-gray-a5 bg-gray-a3 text-foreground font-medium',
        success: 'border-success-border bg-success-surface text-success-text font-medium',
        warning: 'border-warning-border bg-warning-surface text-warning-text font-medium',
        danger: 'border-danger-border bg-danger-surface text-danger-text font-medium',
        info: 'border-info-border bg-info-surface text-info-text font-medium',
      },
      tone: STATUS_TONE,
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

function Badge({ className, variant, tone, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant, tone }), className)} {...props} />
}

export { Badge, badgeVariants }

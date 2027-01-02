import { cva } from 'class-variance-authority'
import { cn } from '#ui/lib/utils'
import type { MethodTagProps } from '#ui/types/interfaces/ui'
import { isKnown } from '#ui/lib/method-tag'

export const methodTagVariants = cva(
  'shrink-0 rounded border bg-transparent font-mono font-semibold uppercase tracking-[0.04em]',
  {
    variants: {
      method: {
        GET: 'border-emerald-500/40 text-emerald-700 dark:text-emerald-400',
        POST: 'border-sky-500/40 text-sky-700 dark:text-sky-400',
        PATCH: 'border-amber-500/40 text-amber-800 dark:text-amber-300',
        PUT: 'border-amber-500/40 text-amber-800 dark:text-amber-300',
        DELETE: 'border-rose-500/40 text-rose-700 dark:text-rose-400',
        unknown: 'border-foreground/25 text-muted-foreground',
      },
      size: {
        rail: 'px-1 py-px text-[11px] leading-[1.35]',
        bar: 'px-1.5 py-0.5 text-[11px] leading-[1.35]',
      },
    },
    defaultVariants: { method: 'unknown', size: 'rail' },
  },
)

export function MethodTag({ method, size, decorative = true, className }: MethodTagProps) {
  return (
    <span
      className={cn(methodTagVariants({ method: isKnown(method) ? method : 'unknown', size }), className)}
      {...(decorative ? { 'aria-hidden': true } : {})}
    >
      {method}
    </span>
  )
}

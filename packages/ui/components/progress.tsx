import { Progress as ProgressPrimitive } from 'radix-ui'
import { cva } from 'class-variance-authority'

import type { ProgressProps } from '#ui/types/interfaces/ui'
import { PROGRESS_TONES } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'

export const progressVariants = cva('bg-muted relative w-full overflow-hidden rounded-full', {
  variants: {
    size: {
      sm: 'h-1',
      md: 'h-1.5',
    },
  },
  defaultVariants: {
    size: 'md',
  },
})

export const progressIndicatorVariants = cva(
  'h-full rounded-full transition-[width,background-color] duration-300 ease-out',
  {
    variants: {
      tone: {
        [PROGRESS_TONES.DEFAULT]: 'bg-[var(--accent-solid)]',
        [PROGRESS_TONES.SUCCESS]: 'bg-emerald-500',
        [PROGRESS_TONES.WARN]: 'bg-amber-500',
        [PROGRESS_TONES.ERROR]: 'bg-destructive',
      },
    },
    defaultVariants: {
      tone: PROGRESS_TONES.DEFAULT,
    },
  },
)

export function Progress({ value, size, tone, className, ...props }: ProgressProps) {
  const indeterminate = value === null
  const percent = indeterminate ? 0 : Math.min(100, Math.max(0, value))

  return (
    <ProgressPrimitive.Root
      value={indeterminate ? null : percent}
      className={cn(progressVariants({ size }), className)}
      {...props}
    >
      {indeterminate ? (
        <span className="usage-rail-stream block size-full" />
      ) : (
        <ProgressPrimitive.Indicator
          className={progressIndicatorVariants({ tone })}
          style={{ width: `${percent}%` }}
        />
      )}
    </ProgressPrimitive.Root>
  )
}

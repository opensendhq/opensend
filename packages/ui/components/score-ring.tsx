import {
  SCORE_MAX,
  SCORE_RING_BOX,
  SCORE_RING_CENTER,
  SCORE_RING_CIRCUMFERENCE,
  SCORE_RING_RADIUS,
  SCORE_RING_STROKE,
  STATUS_TONE_STROKE,
} from '#ui/constants/ui'
import type { ScoreRingProps } from '#ui/types/interfaces/ui'
import { cva } from 'class-variance-authority'
import { cn } from '#ui/lib/utils'

export const scoreRingVariants = cva(
  'relative inline-flex shrink-0 items-center justify-center',
  {
    variants: {
      size: {
        md: 'size-10 text-support',
        sm: 'size-7 text-[10.5px]',
      },
    },
    defaultVariants: { size: 'md' },
  },
)

export function ScoreRing({ value, tone, label, size, children, className }: ScoreRingProps) {
  const share = value === null ? 0 : Math.min(1, Math.max(0, value / SCORE_MAX))

  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      className={cn(scoreRingVariants({ size }), className)}
    >
      <svg
        viewBox={`0 0 ${SCORE_RING_BOX} ${SCORE_RING_BOX}`}
        aria-hidden
        className="absolute inset-0 size-full -rotate-90"
      >
        <circle
          cx={SCORE_RING_CENTER}
          cy={SCORE_RING_CENTER}
          r={SCORE_RING_RADIUS}
          fill="none"
          strokeWidth={SCORE_RING_STROKE}
          className="stroke-foreground/10"
        />
        {share > 0 ? (
          <circle
            cx={SCORE_RING_CENTER}
            cy={SCORE_RING_CENTER}
            r={SCORE_RING_RADIUS}
            fill="none"
            strokeWidth={SCORE_RING_STROKE}
            strokeLinecap="round"
            strokeDasharray={SCORE_RING_CIRCUMFERENCE}
            strokeDashoffset={SCORE_RING_CIRCUMFERENCE * (1 - share)}
            className={cn('transition-[stroke-dashoffset] duration-500', STATUS_TONE_STROKE[tone])}
          />
        ) : null}
      </svg>

      <span
        aria-hidden={label ? true : undefined}
        className="relative inline-flex items-center justify-center font-semibold leading-none tabular-nums"
      >
        {children}
      </span>
    </span>
  )
}

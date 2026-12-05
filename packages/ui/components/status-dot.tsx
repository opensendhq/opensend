import type { StatusDotProps } from '#ui/types/interfaces/status'
import { STATUS_TONE_DOTS } from '#ui/constants/status'
import { cn } from '#ui/lib/utils'

export function StatusDot({ status, square = false, className }: StatusDotProps) {
  const dot = STATUS_TONE_DOTS[status.tone]
  const shape = square ? 'size-2 rounded-[1px]' : 'size-1.5 rounded-full'

  return (
    <span
      aria-hidden
      className={cn(
        'relative flex shrink-0 items-center justify-center',
        square ? 'size-2' : 'size-1.5',
        className,
      )}
    >
      {status.pulse && (
        <span className={cn('absolute inline-flex animate-ping opacity-60', shape, dot)} />
      )}
      <span className={cn('relative inline-flex', shape, dot)} />
    </span>
  )
}

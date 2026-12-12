import { cn } from '#ui/lib/utils'
import type { ToneIconProps } from '#ui/types/interfaces/tones'
import { siResend } from 'simple-icons'

export function ResendIcon({ className }: ToneIconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn('fill-current', className)}>
      <path d={siResend.path} />
    </svg>
  )
}

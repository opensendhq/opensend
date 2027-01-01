import { LanguageMark } from '#ui/components/docs/language-mark'
import {
  PROVIDER_MARK_GOOGLE_IMAGE,
  PROVIDER_MARK_GOOGLE_SIZE,
  PROVIDER_MARKS,
} from '#ui/constants/provider-marks'
import { cn } from '#ui/lib/utils'
import type { ProviderMarkProps } from '#ui/types/interfaces/ui'

export function ProviderMark({ provider, className }: ProviderMarkProps) {
  if (provider === PROVIDER_MARKS.GOOGLE) {
    return (
      <img
        src={PROVIDER_MARK_GOOGLE_IMAGE}
        width={PROVIDER_MARK_GOOGLE_SIZE.width}
        height={PROVIDER_MARK_GOOGLE_SIZE.height}
        alt=""
        aria-hidden
        draggable={false}
        className={cn('size-4 shrink-0 select-none object-contain', className)}
      />
    )
  }

  return <LanguageMark language={provider} className={cn('size-4', className)} />
}

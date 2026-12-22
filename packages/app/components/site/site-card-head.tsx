import { SITE_CARD_HEAD_CLASS } from '@/constants/site'
import type { SiteCardHeadProps } from '@/types/interfaces/site'
import { DOT_GROUND_CLASS, STRIP_LABEL_CLASS } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function SiteCardHead({ icon: Mark, children }: SiteCardHeadProps) {
  return (
    <div className={cn(DOT_GROUND_CLASS, STRIP_LABEL_CLASS, SITE_CARD_HEAD_CLASS)}>
      <Mark aria-hidden className="size-3.5 shrink-0" />
      {children}
    </div>
  )
}

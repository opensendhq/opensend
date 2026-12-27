import {
  SITE_MOVE_KIND_LABELS,
  SITE_MOVE_KIND_STATES,
  SITE_MOVE_KIND_TONES,
} from '@/constants/site-move'
import { PRODUCT_NAME, PRODUCT_SLUG } from '@repo/api/constants/product-config'
import type { SiteMoveKindRowProps } from '@/types/interfaces/site-move'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'
import { HOMEPAGE_SENDER_BRANDS } from '@/constants/homepage-brands'
import { Badge } from '@repo/ui/components/badge'

export function SiteMoveKindRow({ kind, state, head }: SiteMoveKindRowProps) {
  const Mark = kind.icon
  const moved = state === SITE_MOVE_KIND_STATES.MOVED

  return (
    <li className="flex min-h-14 items-center gap-3 px-4 sm:px-5">
      <Mark aria-hidden className="text-muted-foreground size-4 shrink-0" />
      <span className="text-foreground min-w-0 flex-1 truncate text-[14px] font-medium">
        {kind.label()}
      </span>
      <span className="text-muted-foreground flex w-24 shrink-0 items-center gap-2 text-[13px] sm:w-32">
        <LanguageMark language={moved ? PRODUCT_SLUG : head.mark} brands={HOMEPAGE_SENDER_BRANDS} />
        <span className="truncate">{moved ? PRODUCT_NAME : head.label}</span>
      </span>
      <span className="flex w-16 shrink-0 justify-end">
        <Badge variant={SITE_MOVE_KIND_TONES[state]}>{SITE_MOVE_KIND_LABELS[state]()}</Badge>
      </span>
    </li>
  )
}

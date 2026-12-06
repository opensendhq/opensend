import type { SiteShareStickerProps } from '@/types/interfaces/site-share'
import { Sticker } from '@repo/ui/components/sticker'

export function SiteShareSticker({ slot, icon, label, value }: SiteShareStickerProps) {
  return (
    <span className={slot.className}>
      <Sticker icon={icon} label={label} tilt={slot.tilt}>
        {value}
      </Sticker>
    </span>
  )
}

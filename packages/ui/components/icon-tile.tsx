import { LanguageMark } from '#ui/components/docs/language-mark'
import {
  ICON_TILE_BRAND_CLASS,
  ICON_TILE_SIZE_CLASSES,
  ICON_TILE_SIZES,
  ICON_TILE_TONE_CLASSES,
  TIMELINE_TONES,
} from '#ui/constants/shell'
import { cn } from '#ui/lib/utils'
import type { IconTileProps } from '#ui/types/interfaces/shell'

export function IconTile({
  icon: Icon,
  brand,
  size = ICON_TILE_SIZES.MD,
  tone = TIMELINE_TONES.NEUTRAL,
  className,
}: IconTileProps) {
  return (
    <span
      aria-hidden
      className={cn(
        'inline-flex shrink-0 items-center justify-center border',
        ICON_TILE_SIZE_CLASSES[size],
        ICON_TILE_TONE_CLASSES[tone],
        brand && ICON_TILE_BRAND_CLASS,
        className,
      )}
    >
      {brand ? <LanguageMark language={brand} /> : Icon ? <Icon /> : null}
    </span>
  )
}

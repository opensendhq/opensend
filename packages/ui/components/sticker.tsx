import {
  EDGE_SURFACE_CLASS,
  STICKER_FACE_CLASSES,
  STICKER_SIZES,
  STICKER_TILE_CLASSES,
  STICKER_TILT_CLASSES,
  STICKER_TILTS,
  STICKER_VALUE_CLASSES,
} from '#ui/constants/tones'
import { cn } from '#ui/lib/utils'
import type { StickerProps } from '#ui/types/interfaces/tones'

export function Sticker({
  icon: Icon,
  label,
  tone,
  size = STICKER_SIZES.MD,
  tilt = STICKER_TILTS.LEFT,
  className,
  children,
}: StickerProps) {
  return (
    <span
      data-tone={tone}
      className={cn(
        EDGE_SURFACE_CLASS,
        'inline-flex select-none items-center',
        STICKER_FACE_CLASSES[size],
        STICKER_TILT_CLASSES[tilt],
        className,
      )}
    >
      {Icon ? (
        <span
          aria-hidden
          className={cn(
            'bg-tone text-tone-on flex shrink-0 items-center justify-center',
            STICKER_TILE_CLASSES[size],
          )}
        >
          <Icon weight="bold" />
        </span>
      ) : null}
      <span className="grid">
        {label ? (
          <span className="text-muted-foreground text-[11px] font-medium uppercase leading-4 tracking-[0.14em]">
            {label}
          </span>
        ) : null}
        <span
          className={cn(
            'whitespace-nowrap font-semibold tracking-[-0.01em]',
            STICKER_VALUE_CLASSES[size],
          )}
        >
          {children}
        </span>
      </span>
    </span>
  )
}

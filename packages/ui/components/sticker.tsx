import { EDGE_SURFACE_CLASS, STICKER_TILT_CLASSES, STICKER_TILTS } from '#ui/constants/tones'
import { cn } from '#ui/lib/utils'
import type { StickerProps } from '#ui/types/interfaces/tones'

export function Sticker({
  icon: Icon,
  label,
  tone,
  tilt = STICKER_TILTS.LEFT,
  className,
  children,
}: StickerProps) {
  return (
    <span
      data-tone={tone}
      className={cn(
        EDGE_SURFACE_CLASS,
        'inline-flex select-none items-center gap-2.5 px-2.5 py-1.5',
        STICKER_TILT_CLASSES[tilt],
        className,
      )}
    >
      {Icon ? (
        <span
          aria-hidden
          className="bg-tone text-tone-on flex size-8 shrink-0 items-center justify-center rounded-[5px] [&_svg]:size-[18px]"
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
        <span className="whitespace-nowrap text-[15px] font-semibold leading-5 tracking-[-0.01em]">
          {children}
        </span>
      </span>
    </span>
  )
}

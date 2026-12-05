import { TONE_TILE_LIVELY_CLASS } from '#ui/constants/tones'
import { cn } from '#ui/lib/utils'
import type { ToneTileProps } from '#ui/types/interfaces/tones'

export function ToneTile({ icon: Icon, tone, lively = false, className }: ToneTileProps) {
  return (
    <span
      aria-hidden
      data-tone={tone}
      className={cn(
        'bg-tone text-tone-on inline-flex size-7 shrink-0 items-center justify-center rounded-[6px] [&_svg]:size-4',
        lively && TONE_TILE_LIVELY_CLASS,
        className,
      )}
    >
      <Icon weight="bold" />
    </span>
  )
}

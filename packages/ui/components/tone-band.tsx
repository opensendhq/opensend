import { PixelField } from '#ui/components/pixel-field'
import { PIXEL_EDGE_CELL, PIXEL_PATTERNS } from '#ui/constants/pixel'
import { BAND_GRID_CLASS, TONE_BAND_EDGE_CLASS } from '#ui/constants/tones'
import { cn } from '#ui/lib/utils'
import type { ToneBandProps } from '#ui/types/interfaces/tones'

export function ToneBand({ tone, edges = true, className, children }: ToneBandProps) {
  return (
    <div data-tone={tone} className={cn('bg-tone-band text-tone-band-ink relative', className)}>
      <div aria-hidden className={cn(BAND_GRID_CLASS, 'pointer-events-none absolute inset-0')} />
      {edges ? (
        <>
          <span aria-hidden className={cn(TONE_BAND_EDGE_CLASS, 'right-full')}>
            <PixelField pattern={PIXEL_PATTERNS.EDGE_LEFT} cell={PIXEL_EDGE_CELL} gap={0} />
          </span>
          <span aria-hidden className={cn(TONE_BAND_EDGE_CLASS, 'left-full')}>
            <PixelField pattern={PIXEL_PATTERNS.EDGE_RIGHT} cell={PIXEL_EDGE_CELL} gap={0} />
          </span>
        </>
      ) : null}
      <div className="relative">{children}</div>
    </div>
  )
}

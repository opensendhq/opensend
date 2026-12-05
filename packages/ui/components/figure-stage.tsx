import { PixelCorner } from '#ui/components/pixel-corner'
import { PixelField } from '#ui/components/pixel-field'
import { PIXEL_PATTERNS, PIXEL_STAGE_CELL } from '#ui/constants/pixel'
import { DOT_GROUND_CLASS } from '#ui/constants/tones'
import { cn } from '#ui/lib/utils'
import type { FigureStageProps } from '#ui/types/interfaces/tones'

export function FigureStage({
  tone,
  dotted = false,
  className,
  plateClassName,
  children,
}: FigureStageProps) {
  return (
    <div
      data-tone={tone}
      className={cn('bg-tone-soft relative isolate flex min-w-0 p-4 sm:p-7', className)}
    >
      <PixelField
        pattern={PIXEL_PATTERNS.FRAME}
        cell={PIXEL_STAGE_CELL}
        gap={0}
        className="text-tone-line absolute inset-0 -z-10"
      />
      <div
        className={cn(
          'bg-background relative flex min-w-0 flex-1 flex-col',
          dotted && DOT_GROUND_CLASS,
          plateClassName,
        )}
      >
        <PixelCorner className="text-tone absolute left-2.5 top-2.5 max-sm:hidden" />
        <PixelCorner flipped className="text-tone absolute right-2.5 top-2.5 max-sm:hidden" />
        {children}
      </div>
    </div>
  )
}

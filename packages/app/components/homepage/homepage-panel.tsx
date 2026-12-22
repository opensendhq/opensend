import type { HomepagePanelProps } from '@/types/interfaces/homepage'
import { PixelField } from '@repo/ui/components/pixel-field'
import { PIXEL_PATTERNS, PIXEL_STRIP_CELL } from '@repo/ui/constants/pixel'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { cn } from '@repo/ui/lib/utils'

export function HomepagePanel({
  className,
  contentClassName,
  still = false,
  children,
}: HomepagePanelProps) {
  return (
    <div
      data-tone={FEATURE_TONES.BLUE}
      className={cn('bg-tone relative isolate overflow-hidden', className)}
    >
      <div aria-hidden className="absolute inset-0 -z-10 text-white/35">
        <PixelField
          pattern={PIXEL_PATTERNS.CLOUD}
          cell={PIXEL_STRIP_CELL}
          alive={!still}
          early={!still}
        />
      </div>
      <div className={cn('relative w-full', contentClassName)}>{children}</div>
    </div>
  )
}

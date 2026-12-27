import type { TabIndicatorProps } from '#ui/types/interfaces/ui'
import { useTrackSlide } from '#ui/hooks/use-track-slide'
import { TAB_INDICATOR_CLASSES } from '#ui/constants/ui'
import { cn } from '#ui/lib/utils'

export function TabIndicator({ layoutId, variant, className }: TabIndicatorProps) {
  const ref = useTrackSlide(layoutId)

  return <span ref={ref} aria-hidden className={cn(TAB_INDICATOR_CLASSES[variant], className)} />
}

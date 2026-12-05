import { useStillMotion } from '#ui/hooks/use-still-motion'
import { useTrackSlide } from '#ui/hooks/use-track-slide'
import { motion } from 'motion/react'
import { cn } from '#ui/lib/utils'
import {
  TAB_INDICATOR_CLASSES,
  TAB_INDICATOR_SPRING,
  TAB_INDICATOR_STILL,
} from '#ui/constants/ui'
import type { TabIndicatorProps } from '#ui/types/interfaces/ui'

export function TabIndicator({
  layoutId,
  variant,
  transition,
  className,
  style,
  withinTrack,
}: TabIndicatorProps) {
  const still = useStillMotion()
  const moving = transition ?? TAB_INDICATOR_SPRING
  const trackRef = useTrackSlide(withinTrack ? layoutId : null, still ? null : moving)
  const classes = cn(TAB_INDICATOR_CLASSES[variant], className)

  if (withinTrack) return <span ref={trackRef} aria-hidden style={style} className={classes} />

  return (
    <motion.span
      aria-hidden
      layoutId={layoutId}
      transition={still ? TAB_INDICATOR_STILL : moving}
      style={style}
      className={classes}
    />
  )
}

import { useSpring, useTransform } from 'motion/react'
import { useStillMotion } from '#ui/hooks/use-still-motion'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { useEffect } from 'react'
import { cn } from '#ui/lib/utils'
import type { AnimatedNumberProps } from '#ui/types/types/ui'
import { ANIMATED_NUMBER_DEFAULT_TAG } from '#ui/constants/ui'
import { motionComponentFor } from '#ui/lib/animated-number'

export function AnimatedNumber({
  value,
  className,
  springOptions,
  as = ANIMATED_NUMBER_DEFAULT_TAG,
}: AnimatedNumberProps) {
  const MotionComponent = motionComponentFor(as)

  const still = useStillMotion()
  const spring = useSpring(value, springOptions)
  const locale = getLocale()
  const display = useTransform(spring, (current) => Math.round(current).toLocaleString(locale))

  useEffect(() => {
    if (still) spring.jump(value)
    else spring.set(value)
  }, [spring, value, still])

  return (
    // eslint-disable-next-line react/static-components
    <MotionComponent className={cn('tabular-nums', className)}>{display}</MotionComponent>
  )
}

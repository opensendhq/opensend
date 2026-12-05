import { motion } from 'motion/react'
import { motionComponents } from '#ui/components/animated-number/motion-components'

export const motionComponentFor = (as: React.ElementType): React.ElementType => {
  const cached = motionComponents.get(as)
  if (cached) return cached
  const created = motion.create(as as string)
  motionComponents.set(as, created)
  return created
}

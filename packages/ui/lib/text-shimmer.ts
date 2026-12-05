import React, { type JSX } from 'react'
import { motion } from 'motion/react'
import { motionComponents } from '#ui/components/text-shimmer/motion-components'

export const motionComponentFor = (as: React.ElementType): React.ElementType => {
  const cached = motionComponents.get(as)
  if (cached) return cached
  const created = motion.create(as as keyof JSX.IntrinsicElements)
  motionComponents.set(as, created)
  return created
}

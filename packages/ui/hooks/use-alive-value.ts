import { useStillMotion } from '#ui/hooks/use-still-motion'
import { useInView } from 'motion/react'
import type { RefObject } from 'react'

export function useAliveValue(ref: RefObject<Element | null>) {
  const inView = useInView(ref, { margin: '-8% 0px -8% 0px' })
  const still = useStillMotion()
  return inView && !still
}

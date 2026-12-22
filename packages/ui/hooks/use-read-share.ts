import { readShareOf } from '#ui/lib/read-share'
import { type MotionValue, useScroll, useTransform } from 'motion/react'
import type { RefObject } from 'react'

export function useReadShare(target: RefObject<HTMLElement | null>): MotionValue<number> {
  const { scrollY } = useScroll()

  return useTransform(scrollY, (top) => readShareOf(target.current, top))
}

import { ANIMATED_NUMBER_EASE_POWER, ANIMATED_NUMBER_MS } from '#ui/constants/animated-number'
import { textBetween } from '#ui/lib/animated-number'
import { prefersStillMotion } from '#ui/lib/motion-preference'
import { useLayoutEffect, useRef, type RefObject } from 'react'

export function useAnimatedNumber(text: string): RefObject<HTMLSpanElement | null> {
  const place = useRef<HTMLSpanElement>(null)
  const shown = useRef(text)

  useLayoutEffect(() => {
    const line = place.current?.firstChild
    const between = prefersStillMotion() ? null : textBetween(shown.current, text)
    shown.current = text
    if (!line || !between) return

    const show = (share: number) => {
      shown.current = between(share)
      line.nodeValue = shown.current
    }
    let frame = 0
    let started: number | null = null
    const step = (now: number) => {
      started ??= now
      const passed = Math.min(1, (now - started) / ANIMATED_NUMBER_MS)
      show(1 - (1 - passed) ** ANIMATED_NUMBER_EASE_POWER)
      if (passed < 1) frame = requestAnimationFrame(step)
    }
    show(0)
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [text])

  return place
}

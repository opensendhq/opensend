import { TYPED_TEXT_CHARS_PER_SECOND } from '#ui/constants/ui'
import { useStillMotion } from '#ui/hooks/use-still-motion'
import { useEffect, useState } from 'react'

export function useTypedCount(
  length: number,
  playing: boolean,
  charsPerSecond: number = TYPED_TEXT_CHARS_PER_SECOND,
): number {
  const still = useStillMotion()
  const [shown, setShown] = useState(0)

  useEffect(() => {
    if (!playing || still) return
    let frame = 0
    let started: number | null = null
    const step = (now: number) => {
      started ??= now
      const next = Math.min(length, Math.ceil(((now - started) / 1000) * charsPerSecond))
      setShown(next)
      if (next < length) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [playing, still, length, charsPerSecond])

  if (still) return length
  return playing ? Math.min(shown, length) : 0
}

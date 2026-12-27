import { leaveTrack, slideFromDeparture } from '#ui/lib/track-slide'
import { useLayoutEffect, useRef } from 'react'

export function useTrackSlide(id: string) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    slideFromDeparture(id, node)

    return () => leaveTrack(id, node)
  }, [id])

  return ref
}

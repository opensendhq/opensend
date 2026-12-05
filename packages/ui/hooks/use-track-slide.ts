import { noteDeparture, slideFromDeparture } from '#ui/lib/track-slide'
import type { Transition } from 'motion/react'
import { useLayoutEffect, useRef } from 'react'

export function useTrackSlide(id: string | null, transition: Transition | null) {
  const ref = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    const node = ref.current
    if (!id || !node) return
    const sliding = slideFromDeparture(id, node, transition)

    return () => {
      noteDeparture(id, node)
      sliding?.stop()
    }
  }, [id, transition])

  return ref
}

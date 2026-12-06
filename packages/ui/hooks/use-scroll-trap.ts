import { holdsInPlace, scrollsWithin } from '#ui/lib/scroll-trap'
import { type RefObject, useEffect, useRef } from 'react'

export const useScrollTrap = <Pane extends HTMLElement>(): RefObject<Pane | null> => {
  const ref = useRef<Pane>(null)

  useEffect(() => {
    const pane = ref.current
    if (!pane) return
    const trap = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      if (!holdsInPlace(pane)) return
      if (!scrollsWithin(event.target, pane, event.deltaY)) event.preventDefault()
    }
    pane.addEventListener('wheel', trap, { passive: false })
    return () => pane.removeEventListener('wheel', trap)
  }, [])

  return ref
}

import { DRAG_SCROLL_IGNORE, DRAG_SCROLL_THRESHOLD_PX } from '#ui/constants/hooks'
import type { DragScrollOrigin } from '#ui/types/interfaces/hooks'
import { useCallback, useEffect, useRef, useState } from 'react'

export function useDragScroll<T extends HTMLElement>() {
  const ref = useRef<T | null>(null)
  const start = useRef<DragScrollOrigin | null>(null)
  const dragged = useRef(false)
  const [dragging, setDragging] = useState(false)

  const stop = useCallback(() => {
    start.current = null
    setDragging(false)
  }, [])

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const down = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return
      if (node.scrollWidth <= node.clientWidth) return
      if (event.target instanceof Element && event.target.closest(DRAG_SCROLL_IGNORE)) return
      start.current = {
        x: event.clientX,
        y: event.clientY,
        left: node.scrollLeft,
        pointerId: event.pointerId,
      }
      dragged.current = false
    }

    const move = (event: PointerEvent) => {
      const from = start.current
      if (!from) return
      const dx = event.clientX - from.x
      const dy = event.clientY - from.y
      if (!dragged.current) {
        if (Math.abs(dx) < DRAG_SCROLL_THRESHOLD_PX || Math.abs(dx) <= Math.abs(dy)) return
        dragged.current = true
        setDragging(true)
        node.setPointerCapture(from.pointerId)
        window.getSelection()?.removeAllRanges()
      }
      node.scrollLeft = from.left - dx
    }

    const up = (event: PointerEvent) => {
      const from = start.current
      if (from && node.hasPointerCapture(event.pointerId))
        node.releasePointerCapture(event.pointerId)
      stop()
    }

    const click = (event: MouseEvent) => {
      if (!dragged.current) return
      dragged.current = false
      event.preventDefault()
      event.stopPropagation()
    }

    const noDrag = (event: DragEvent) => event.preventDefault()

    node.addEventListener('pointerdown', down)
    node.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    node.addEventListener('click', click, true)
    node.addEventListener('dragstart', noDrag)

    return () => {
      node.removeEventListener('pointerdown', down)
      node.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      node.removeEventListener('click', click, true)
      node.removeEventListener('dragstart', noDrag)
    }
  }, [stop])

  return { ref, dragging }
}

import {
  designCanvasMeasureToolbar,
  designCanvasSamePlacement,
  designCanvasVisibleElement,
} from '@/lib/dashboard-design-canvas'
import type { DashboardDesignCanvasPlacementOptions } from '@/types/interfaces/dashboard-design-canvas'
import { useEffect } from 'react'

export function useDashboardDesignCanvasPlacement({
  canvas,
  targetId,
  html,
  revision,
}: DashboardDesignCanvasPlacementOptions) {
  const { scrollerRef, rootRef, painted, editing, setPlacement } = canvas

  useEffect(() => {
    const scroller = scrollerRef.current
    const root = rootRef.current
    if (!scroller || !root || !targetId) return

    let frame = 0
    const place = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const next = designCanvasMeasureToolbar(scroller, root, targetId)
        setPlacement((current) => (designCanvasSamePlacement(current, next) ? current : next))
      })
    }

    place()
    scroller.addEventListener('scroll', place, { passive: true })
    root.addEventListener('scroll', place, { passive: true, capture: true })
    window.addEventListener('resize', place)
    const observer = new ResizeObserver(place)
    observer.observe(scroller)
    for (const child of root.children) observer.observe(child)
    const element = designCanvasVisibleElement(root, targetId)
    if (element) observer.observe(element)

    return () => {
      cancelAnimationFrame(frame)
      scroller.removeEventListener('scroll', place)
      root.removeEventListener('scroll', place, { capture: true })
      window.removeEventListener('resize', place)
      observer.disconnect()
    }
  }, [targetId, html, revision, painted, editing])
}

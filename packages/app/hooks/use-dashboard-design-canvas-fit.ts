import {
  DASHBOARD_DESIGN_CANVAS_DESKTOP_MIN,
  DASHBOARD_DESIGN_CANVAS_ZOOM_STEPS,
} from '@/constants/dashboard-design-canvas'
import type { RefObject } from 'react'
import { useEffect, useState } from 'react'

export function useDashboardDesignCanvasFit(
  scrollerRef: RefObject<HTMLDivElement | null>,
  fitted: boolean,
): number {
  const [zoom, setZoom] = useState(1)

  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller || !fitted) return
    const fit = () => {
      const ratio = scroller.clientWidth / DASHBOARD_DESIGN_CANVAS_DESKTOP_MIN
      const steps = DASHBOARD_DESIGN_CANVAS_ZOOM_STEPS
      setZoom(ratio > 0 && ratio < 1 ? Math.round(ratio * steps) / steps : 1)
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(scroller)
    return () => observer.disconnect()
  }, [fitted])

  return fitted ? zoom : 1
}

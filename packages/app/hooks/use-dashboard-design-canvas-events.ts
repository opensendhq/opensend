import { designCanvasBind } from '@/lib/dashboard-design-canvas-events'
import type { DashboardDesignCanvasState } from '@/types/interfaces/dashboard-design-canvas'
import { useEffect } from 'react'

export function useDashboardDesignCanvasEvents({
  wrapperRef,
  scrollerRef,
  rootRef,
  toolbarRef,
  paintedRef,
  view,
  editingRef,
  quietRef,
  setEditing,
  setPainted,
  setHint,
  setDragging,
  setDragId,
  setHoveredId,
}: DashboardDesignCanvasState) {
  useEffect(() => {
    const wrapper = wrapperRef.current
    const scroller = scrollerRef.current
    const root = rootRef.current
    if (!wrapper || !scroller || !root) return
    return designCanvasBind({
      wrapper,
      scroller,
      root,
      view,
      editingRef,
      quietRef,
      paintedRef,
      toolbarRef,
      setEditing,
      setPainted,
      setHint,
      setDragging,
      setDragId,
      setHoveredId,
    })
  }, [])
}

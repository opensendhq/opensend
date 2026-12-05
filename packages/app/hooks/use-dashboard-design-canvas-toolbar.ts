import { useDashboardDesignCanvasPlacement } from '@/hooks/use-dashboard-design-canvas-placement'
import { designBlockAt, designPathOfId, designSiblingCount } from '@/lib/dashboard-design'
import {
  designCanvasMarkDragging,
  designCanvasVisibleElement,
} from '@/lib/dashboard-design-canvas'
import { designCanvasApply } from '@/lib/dashboard-design-canvas-actions'
import { designDragMove } from '@/lib/dashboard-design-drag'
import type {
  DashboardDesignCanvasToolbarOptions,
  DashboardDesignCanvasToolbarState,
} from '@/types/interfaces/dashboard-design-canvas'
import type { DashboardDesignAction } from '@/types/types/dashboard-design'
import type { DragEvent, PointerEvent } from 'react'

export function useDashboardDesignCanvasToolbar({
  canvas,
  body,
  selectedId,
  onSelect,
  onChange,
  html,
  revision,
}: DashboardDesignCanvasToolbarOptions): DashboardDesignCanvasToolbarState {
  const { wrapperRef, scrollerRef, rootRef, menuId, dragId, hoveredId } = canvas
  const { setDragId, setHoveredId } = canvas
  const targetId = menuId ?? dragId ?? selectedId ?? hoveredId

  useDashboardDesignCanvasPlacement({ canvas, targetId, html, revision })

  const targetPath = targetId ? designPathOfId(body, targetId) : null
  const targetBlock = targetPath ? designBlockAt(body, targetPath) : null
  const targetIndex = targetPath?.[targetPath.length - 1] ?? 0
  const targetSiblings = targetPath ? designSiblingCount(body, targetPath) : 0

  const focusCanvas = () => wrapperRef.current?.focus({ preventScroll: true })

  const onToolbarAction = (action: DashboardDesignAction) => {
    if (targetId) designCanvasApply({ body, onChange, onSelect }, targetId, action, rootRef.current)
  }

  const onToolbarSelect = () => {
    if (targetId) onSelect(targetId)
    focusCanvas()
  }

  const onHandleDragStart = (event: DragEvent<HTMLButtonElement>) => {
    const root = rootRef.current
    if (!root || !targetId) return
    setDragId(targetId)
    designDragMove(event.dataTransfer, targetId)
    const element = designCanvasVisibleElement(root, targetId)
    if (!element) return
    const box = element.getBoundingClientRect()
    const offsetX = Math.min(Math.max(event.clientX - box.left, 0), box.width)
    event.dataTransfer.setDragImage(element, offsetX, 0)
    designCanvasMarkDragging(root, targetId)
  }

  const onToolbarPointerLeave = (event: PointerEvent<HTMLDivElement>) => {
    if (event.buttons !== 0) return
    const next = event.relatedTarget
    if (next instanceof Node && scrollerRef.current?.contains(next)) return
    setHoveredId(null)
  }

  const onMenuCloseAutoFocus = (event: Event) => {
    event.preventDefault()
    focusCanvas()
  }

  return {
    targetId,
    targetPath,
    targetBlock,
    targetIndex,
    targetSiblings,
    onToolbarAction,
    onToolbarSelect,
    onHandleDragStart,
    onToolbarPointerLeave,
    onMenuCloseAutoFocus,
  }
}

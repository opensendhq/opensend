import { DASHBOARD_DESIGN_ACTIONS } from '@/constants/dashboard-design'
import { designPlanAction } from '@/lib/dashboard-design'
import {
  designCanvasActionForKey,
  designCanvasIdFor,
  designCanvasPlainKey,
  designCanvasStep,
  designCanvasVisibleElement,
} from '@/lib/dashboard-design-canvas'
import { designCanvasApply } from '@/lib/dashboard-design-canvas-actions'
import { designCanvasDropHandlers } from '@/lib/dashboard-design-canvas-dragging'
import { designCanvasEditingHandlers } from '@/lib/dashboard-design-canvas-editing'
import type { DashboardDesignCanvasContext } from '@/types/interfaces/dashboard-design-canvas'
import { isTypingTarget } from '@repo/ui/lib/shortcuts'

export function designCanvasBind(context: DashboardDesignCanvasContext) {
  const { wrapper, scroller, root, view, editingRef, toolbarRef } = context
  const { setDragging, setDragId, setHoveredId } = context
  const editing = designCanvasEditingHandlers(context)
  const drops = designCanvasDropHandlers(context)

  const onPointerOver = (event: PointerEvent) => {
    setDragging(false)
    setDragId(null)
    setHoveredId(designCanvasIdFor(event))
  }

  const onPointerLeave = (event: PointerEvent) => {
    if (event.buttons !== 0) return
    const next = event.relatedTarget
    if (next instanceof Node && toolbarRef.current?.contains(next)) return
    setHoveredId(null)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (editingRef.current || event.defaultPrevented) return
    const origin = event.composedPath()[0] ?? null
    if (isTypingTarget(origin)) return
    if (origin instanceof Node && toolbarRef.current?.contains(origin)) return
    const current = view.current
    const plain = designCanvasPlainKey(event)

    if (plain && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      const next = designCanvasStep(
        current.body,
        current.selectedId,
        event.key === 'ArrowDown' ? 1 : -1,
      )
      if (next === null) return
      event.preventDefault()
      event.stopPropagation()
      if (next !== current.selectedId) current.onSelect(next)
      return
    }

    const id = current.selectedId
    if (!id) return

    if (plain && event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      const plan = designPlanAction(current.body, id, DASHBOARD_DESIGN_ACTIONS.SELECT_PARENT)
      current.onSelect(plan?.select ?? null)
      return
    }

    if (plain && event.key === 'Enter') {
      const element = designCanvasVisibleElement(root, id)
      if (!element || !editing.begin(id, element, null)) return
      event.preventDefault()
      event.stopPropagation()
      return
    }

    const action = designCanvasActionForKey(event)
    if (!action) return
    event.preventDefault()
    event.stopPropagation()
    designCanvasApply(current, id, action, root)
  }

  root.addEventListener('click', editing.onClick as EventListener)
  root.addEventListener('auxclick', editing.onInert)
  root.addEventListener('submit', editing.onInert)
  root.addEventListener('dblclick', editing.onDoubleClick as EventListener)
  root.addEventListener('blur', editing.onBlur as EventListener, true)
  root.addEventListener('keydown', editing.onEditingKeyDown as EventListener)
  root.addEventListener('keyup', editing.onEditingKeyUp as EventListener)
  root.addEventListener('paste', editing.onPaste as EventListener)
  root.addEventListener('dragstart', drops.onDragStart as EventListener)
  root.addEventListener('pointerover', onPointerOver as EventListener)
  scroller.addEventListener('pointerleave', onPointerLeave)
  root.addEventListener('dragenter', drops.acceptDrag as EventListener)
  scroller.addEventListener('dragover', drops.onDragOver)
  scroller.addEventListener('dragleave', drops.onDragLeave)
  scroller.addEventListener('drop', drops.onDrop)
  wrapper.addEventListener('keydown', onKeyDown)
  window.addEventListener('dragstart', drops.onAnyDragStart)
  window.addEventListener('dragend', drops.onAnyDragEnd)
  window.addEventListener('drop', drops.onAnyDragEnd)
  window.addEventListener('keydown', drops.onDragKeyDown, true)

  return () => {
    drops.dispose()
    root.removeEventListener('click', editing.onClick as EventListener)
    root.removeEventListener('auxclick', editing.onInert)
    root.removeEventListener('submit', editing.onInert)
    root.removeEventListener('dblclick', editing.onDoubleClick as EventListener)
    root.removeEventListener('blur', editing.onBlur as EventListener, true)
    root.removeEventListener('keydown', editing.onEditingKeyDown as EventListener)
    root.removeEventListener('keyup', editing.onEditingKeyUp as EventListener)
    root.removeEventListener('paste', editing.onPaste as EventListener)
    root.removeEventListener('dragstart', drops.onDragStart as EventListener)
    root.removeEventListener('pointerover', onPointerOver as EventListener)
    scroller.removeEventListener('pointerleave', onPointerLeave)
    root.removeEventListener('dragenter', drops.acceptDrag as EventListener)
    scroller.removeEventListener('dragover', drops.onDragOver)
    scroller.removeEventListener('dragleave', drops.onDragLeave)
    scroller.removeEventListener('drop', drops.onDrop)
    wrapper.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('dragstart', drops.onAnyDragStart)
    window.removeEventListener('dragend', drops.onAnyDragEnd)
    window.removeEventListener('drop', drops.onAnyDragEnd)
    window.removeEventListener('keydown', drops.onDragKeyDown, true)
  }
}

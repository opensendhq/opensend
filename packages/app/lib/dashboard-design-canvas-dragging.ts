import { DASHBOARD_DESIGN_KIND_DETAILS } from '@/constants/dashboard-design-panels'
import {
  DASHBOARD_DESIGN_CANVAS_DRAGGING,
  DASHBOARD_DESIGN_CANVAS_END_TARGET,
} from '@/constants/dashboard-design-canvas'
import {
  designCanvasClearDragging,
  designCanvasElementFor,
  designCanvasElementsFor,
  designCanvasPointWithin,
  designCanvasVisibleElement,
} from '@/lib/dashboard-design-canvas'
import {
  designCanvasDropElement,
  designCanvasGhost,
  designCanvasLandingHint,
  designCanvasLandingKey,
  designCanvasPastContent,
  designCanvasPlaceGhost,
  designCanvasPlanDrop,
  designCanvasRefusal,
  designCanvasSource,
  designCanvasTargetAt,
} from '@/lib/dashboard-design-canvas-drop'
import {
  designDragEnd,
  designDragIsMove,
  designDragIsNew,
  designDragMove,
} from '@/lib/dashboard-design-drag'
import type {
  DashboardDesignCanvasContext,
  DashboardDesignCanvasSource,
  DashboardDesignCanvasTarget,
} from '@/types/interfaces/dashboard-design-canvas'
import type { DashboardDesignCanvasHint } from '@/types/types/dashboard-design-canvas'
import { DASHBOARD_DESIGN_BLOCK_MARK } from '@repo/api/constants/dashboard-design'

export function designCanvasDropHandlers({
  scroller,
  root,
  view,
  editingRef,
  setHint,
  setDragging,
  setDragId,
}: DashboardDesignCanvasContext) {
  let source: DashboardDesignCanvasSource | null = null
  let target: DashboardDesignCanvasTarget | null = null
  let ghost: HTMLElement | null = null
  let shownKey = ''
  let lineKey = ''
  let dragTimer = 0

  const onDragStart = (event: DragEvent) => {
    if (editingRef.current) return
    const element = designCanvasElementFor(event)
    const id = element?.getAttribute(DASHBOARD_DESIGN_BLOCK_MARK)
    if (!element || !id || !event.dataTransfer) return
    element.setAttribute(DASHBOARD_DESIGN_CANVAS_DRAGGING, '')
    designDragMove(event.dataTransfer, id)
  }

  const showLine = (next: DashboardDesignCanvasHint) => {
    const key = next
      ? `${next.kind}:${next.label}:${Math.round(next.top)}:${Math.round(next.left)}:${Math.round(next.width)}`
      : ''
    if (key === lineKey) return
    lineKey = key
    setHint(next)
  }

  const removeGhost = () => {
    ghost?.remove()
    ghost = null
  }

  const clearDrop = () => {
    removeGhost()
    target = null
    shownKey = ''
    showLine(null)
  }

  const overFor = (event: DragEvent): HTMLElement | null =>
    designCanvasDropElement(designCanvasElementsFor(event), source, view.current.body)

  const resolveTarget = (event: DragEvent): DashboardDesignCanvasTarget | null => {
    if (
      target &&
      ghost?.isConnected &&
      designCanvasPointWithin(ghost, event.clientX, event.clientY)
    ) {
      return target
    }
    const body = view.current.body
    const element = overFor(event)
    if (!element) {
      return designCanvasPastContent(root, body, event.clientY)
        ? DASHBOARD_DESIGN_CANVAS_END_TARGET
        : target
    }
    return designCanvasTargetAt(root, element, event.clientX, event.clientY, body) ?? target
  }

  const showTarget = (next: DashboardDesignCanvasTarget | null, over: HTMLElement | null) => {
    target = next
    const from = source
    const body = view.current.body
    const plan = next && from ? designCanvasPlanDrop(body, from, next, true) : null
    if (!from || !plan?.landing) {
      removeGhost()
      shownKey = ''
      showLine(plan?.refused && from ? designCanvasRefusal(scroller, over, from, body) : null)
      return
    }

    const key = designCanvasLandingKey(plan.landing)
    if (key === shownKey && ghost?.isConnected) return
    if (key === shownKey && !ghost) {
      showLine(designCanvasLandingHint(scroller, root, plan.landing, body))
      return
    }

    removeGhost()
    shownKey = key
    const origin = from.id ? designCanvasVisibleElement(root, from.id) : null
    const created = designCanvasGhost(origin, DASHBOARD_DESIGN_KIND_DETAILS[from.kind].label())
    if (designCanvasPlaceGhost(root, created, plan.landing)) {
      ghost = created
      showLine(null)
      return
    }
    showLine(designCanvasLandingHint(scroller, root, plan.landing, body))
  }

  const acceptDrag = (event: DragEvent) => {
    event.preventDefault()
    if (!event.dataTransfer) return
    event.dataTransfer.dropEffect = designDragIsNew(event.dataTransfer)
      ? 'copy'
      : designDragIsMove(event.dataTransfer)
        ? 'move'
        : 'none'
  }

  const onDragOver = (event: DragEvent) => {
    acceptDrag(event)
    if (!source) source = designCanvasSource(event.dataTransfer, view.current.body)
    showTarget(resolveTarget(event), overFor(event))
  }

  const onDragLeave = (event: DragEvent) => {
    const next = event.relatedTarget
    if (next instanceof Node && scroller.contains(next)) return
    if (
      !(next instanceof Node) &&
      designCanvasPointWithin(scroller, event.clientX, event.clientY)
    ) {
      return
    }
    clearDrop()
  }

  const settle = () => {
    clearDrop()
    source = null
    designCanvasClearDragging(root)
    setDragging(false)
    setDragId(null)
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault()
    const dropped = resolveTarget(event)
    const from = source ?? designCanvasSource(event.dataTransfer, view.current.body)
    settle()
    if (!dropped || !from) return

    const plan = designCanvasPlanDrop(view.current.body, from, dropped, false)
    if (!plan.body || !plan.id) return
    view.current.onChange(plan.body, plan.id)
    if (!from.id) view.current.onSelect(plan.id)
  }

  const onAnyDragStart = (event: DragEvent) => {
    source = designCanvasSource(event.dataTransfer, view.current.body)
    if (event.defaultPrevented) return
    window.clearTimeout(dragTimer)
    dragTimer = window.setTimeout(() => setDragging(true))
  }

  const onAnyDragEnd = () => {
    window.clearTimeout(dragTimer)
    settle()
    designDragEnd()
  }

  const onDragKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && ghost) clearDrop()
  }

  const dispose = () => {
    window.clearTimeout(dragTimer)
    removeGhost()
  }

  return {
    onDragStart,
    acceptDrag,
    onDragOver,
    onDragLeave,
    onDrop,
    onAnyDragStart,
    onAnyDragEnd,
    onDragKeyDown,
    dispose,
  }
}

import {
  DASHBOARD_DESIGN_CANVAS_EDITING,
  DASHBOARD_DESIGN_CANVAS_EDITING_SELECTOR,
  DASHBOARD_DESIGN_CANVAS_MIRRORED_KINDS,
  DASHBOARD_DESIGN_CANVAS_PLAIN_TEXT,
} from '@/constants/dashboard-design-canvas'
import {
  designBlockAt,
  designBlockOfId,
  designIsText,
  designPathOfId,
  designUpdateAt,
} from '@/lib/dashboard-design'
import {
  designCanvasCaretAtEnd,
  designCanvasCaretAtPoint,
  designCanvasEditable,
  designCanvasElementFor,
  designCanvasIdFor,
  designCanvasInsertText,
  designCanvasLineBreaks,
  designCanvasLockChips,
  designCanvasModKey,
  designCanvasRead,
  designCanvasSetDraggable,
  designCanvasShowCommitted,
  designCanvasShowEditable,
  designCanvasWritten,
} from '@/lib/dashboard-design-canvas'
import { designCanvasPaint } from '@/lib/dashboard-design-canvas-paint'
import type {
  DashboardDesignCanvasContext,
  DashboardDesignCanvasPoint,
} from '@/types/interfaces/dashboard-design-canvas'
import { DASHBOARD_DESIGN_BLOCK_MARK } from '@repo/api/constants/dashboard-design'

export function designCanvasEditingHandlers({
  wrapper,
  root,
  view,
  editingRef,
  quietRef,
  paintedRef,
  setEditing,
  setPainted,
}: DashboardDesignCanvasContext) {
  let cancelled = false

  const editingElement = () =>
    root.querySelector<HTMLElement>(DASHBOARD_DESIGN_CANVAS_EDITING_SELECTOR)

  const onClick = (event: MouseEvent) => {
    event.preventDefault()
    const edited = editingElement()
    if (edited && event.composedPath().includes(edited)) return
    const next = designCanvasIdFor(event)
    quietRef.current = next !== view.current.selectedId
    view.current.onSelect(next)
    wrapper.focus({ preventScroll: true })
  }

  const onInert = (event: Event) => {
    event.preventDefault()
  }

  const begin = (
    id: string,
    element: HTMLElement,
    point: DashboardDesignCanvasPoint | null,
  ): boolean => {
    if (editingRef.current) return false
    const block = designBlockOfId(view.current.body, id)
    if (!block || !designIsText(block.kind)) return false

    const target = designCanvasEditable(element)
    const source = designCanvasLineBreaks(block.text ?? '')
    const showsSource = designCanvasRead(target) === source
    if (!showsSource) designCanvasShowEditable(target, source)

    cancelled = false
    editingRef.current = id
    setEditing(true)
    designCanvasSetDraggable(root, false)
    target.setAttribute(DASHBOARD_DESIGN_CANVAS_EDITING, '')
    target.setAttribute('contenteditable', DASHBOARD_DESIGN_CANVAS_PLAIN_TEXT)
    designCanvasLockChips(target, true)
    target.focus()
    const placed = showsSource && point ? designCanvasCaretAtPoint(root, target, point) : false
    if (!placed) designCanvasCaretAtEnd(target)
    return true
  }

  const onDoubleClick = (event: MouseEvent) => {
    const element = designCanvasElementFor(event)
    const id = element?.getAttribute(DASHBOARD_DESIGN_BLOCK_MARK)
    if (!element || !id) return
    if (begin(id, element, { x: event.clientX, y: event.clientY })) event.preventDefault()
  }

  const onBlur = (event: FocusEvent) => {
    const target = event.target
    if (!(target instanceof HTMLElement) || !target.hasAttribute(DASHBOARD_DESIGN_CANVAS_EDITING)) {
      return
    }

    const id = editingRef.current
    const dropped = cancelled
    const text = designCanvasRead(target)
    cancelled = false
    target.removeAttribute(DASHBOARD_DESIGN_CANVAS_EDITING)
    target.removeAttribute('contenteditable')
    designCanvasLockChips(target, false)
    designCanvasSetDraggable(root, true)
    editingRef.current = null
    setEditing(false)
    setPainted((count) => count + 1)

    const current = view.current
    const path = id ? designPathOfId(current.body, id) : null
    const block = path ? designBlockAt(current.body, path) : null
    const source = designCanvasLineBreaks(block?.text ?? '')

    if (!dropped && path && block && text !== source) {
      if (designCanvasWritten(target) !== text) designCanvasShowCommitted(target, text)
      current.onChange(designUpdateAt(current.body, path, (existing) => ({ ...existing, text })))
      return
    }

    const mirrored = !!block && DASHBOARD_DESIGN_CANVAS_MIRRORED_KINDS.includes(block.kind)
    const latest = current.html
    if (latest !== null && (latest !== paintedRef.current || !mirrored)) {
      designCanvasPaint(root, latest, current)
      paintedRef.current = latest
      return
    }
    if (designCanvasWritten(target) !== source) designCanvasShowCommitted(target, source)
  }

  const onEditingKeyDown = (event: KeyboardEvent) => {
    if (!editingRef.current) return
    event.stopPropagation()
    if (event.isComposing) return
    if (event.key === 'Escape') {
      cancelled = true
      event.preventDefault()
      wrapper.focus({ preventScroll: true })
      return
    }
    if (event.key === 'Enter' && designCanvasModKey(event)) {
      event.preventDefault()
      wrapper.focus({ preventScroll: true })
    }
  }

  const onEditingKeyUp = (event: KeyboardEvent) => {
    if (editingRef.current) event.stopPropagation()
  }

  const onPaste = (event: ClipboardEvent) => {
    const target = editingElement()
    if (!target || !event.composedPath().includes(target)) return
    const text = event.clipboardData?.getData('text/plain')
    if (!text) return
    event.preventDefault()
    const normalised = designCanvasLineBreaks(text)
    if (!designCanvasInsertText(root, normalised)) target.append(normalised)
  }

  return {
    onClick,
    onInert,
    onDoubleClick,
    onBlur,
    onEditingKeyDown,
    onEditingKeyUp,
    onPaste,
    begin,
  }
}

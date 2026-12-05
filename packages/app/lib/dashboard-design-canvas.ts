import { DASHBOARD_DESIGN_ACTIONS } from '@/constants/dashboard-design'
import {
  DASHBOARD_DESIGN_CANVAS_BLOCKS_SELECTOR,
  DASHBOARD_DESIGN_CANVAS_CARRIAGE_RETURNS,
  DASHBOARD_DESIGN_CANVAS_DRAGGING,
  DASHBOARD_DESIGN_CANVAS_DRAGGING_SELECTOR,
  DASHBOARD_DESIGN_CANVAS_MIRRORED_KINDS,
  DASHBOARD_DESIGN_CANVAS_SELECTED,
  DASHBOARD_DESIGN_CANVAS_SELECTED_SELECTOR,
  DASHBOARD_DESIGN_CANVAS_TOKEN_END,
  DASHBOARD_DESIGN_CANVAS_TOKEN_START,
  DASHBOARD_DESIGN_CANVAS_TOOLBAR_HEIGHT,
  DASHBOARD_DESIGN_CANVAS_VARIABLES_SELECTOR,
} from '@/constants/dashboard-design-canvas'
import { designFlatten } from '@/lib/dashboard-design'
import type {
  DashboardDesignCanvasPlacement,
  DashboardDesignCanvasPoint,
} from '@/types/interfaces/dashboard-design-canvas'
import type { DashboardDesignAction } from '@/types/types/dashboard-design'
import {
  DASHBOARD_DESIGN_BLOCK_MARK,
  DASHBOARD_DESIGN_SLOT_PARTS,
  DASHBOARD_DESIGN_VARIABLE_MARK,
} from '@repo/api/constants/dashboard-design'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'
import { isMac } from '@repo/ui/lib/platform'

export const designCanvasLineBreaks = (text: string): string =>
  text.replace(DASHBOARD_DESIGN_CANVAS_CARRIAGE_RETURNS, '\n')

const selectorOf = (id: string): string => `[${DASHBOARD_DESIGN_BLOCK_MARK}="${CSS.escape(id)}"]`

export const designCanvasElement = (root: ParentNode, id: string): HTMLElement | null =>
  root.querySelector<HTMLElement>(selectorOf(id))

export const designCanvasElements = (root: ParentNode, id: string): HTMLElement[] => [
  ...root.querySelectorAll<HTMLElement>(selectorOf(id)),
]

export const designCanvasVisibleElement = (root: ParentNode, id: string): HTMLElement | null => {
  const elements = designCanvasElements(root, id)
  return elements.find((element) => element.getClientRects().length > 0) ?? elements[0] ?? null
}

export const designCanvasElementsFor = (event: Event): HTMLElement[] =>
  event
    .composedPath()
    .filter(
      (node): node is HTMLElement =>
        node instanceof HTMLElement && node.hasAttribute(DASHBOARD_DESIGN_BLOCK_MARK),
    )

export const designCanvasElementFor = (event: Event): HTMLElement | null =>
  designCanvasElementsFor(event)[0] ?? null

export const designCanvasIdFor = (event: Event): string | null =>
  designCanvasElementFor(event)?.getAttribute(DASHBOARD_DESIGN_BLOCK_MARK) ?? null

export const designCanvasMarkSelected = (root: ShadowRoot, id: string | null) => {
  for (const marked of root.querySelectorAll(DASHBOARD_DESIGN_CANVAS_SELECTED_SELECTOR)) {
    marked.removeAttribute(DASHBOARD_DESIGN_CANVAS_SELECTED)
  }
  if (id) designCanvasVisibleElement(root, id)?.setAttribute(DASHBOARD_DESIGN_CANVAS_SELECTED, '')
}

export const designCanvasSetDraggable = (root: ShadowRoot, draggable: boolean) => {
  for (const element of root.querySelectorAll(DASHBOARD_DESIGN_CANVAS_BLOCKS_SELECTOR)) {
    element.setAttribute('draggable', String(draggable))
  }
}

export const designCanvasRemoveElements = (root: ShadowRoot, id: string) => {
  for (const element of designCanvasElements(root, id)) element.remove()
}

export const designCanvasMarkDragging = (root: ShadowRoot, id: string) => {
  designCanvasVisibleElement(root, id)?.setAttribute(DASHBOARD_DESIGN_CANVAS_DRAGGING, '')
}

export const designCanvasClearDragging = (root: ShadowRoot) => {
  for (const dragging of root.querySelectorAll(DASHBOARD_DESIGN_CANVAS_DRAGGING_SELECTOR)) {
    dragging.removeAttribute(DASHBOARD_DESIGN_CANVAS_DRAGGING)
  }
}

export const designCanvasEditable = (element: HTMLElement): HTMLElement => {
  const text = element.textContent ?? ''
  if (!text) return element
  const holders = [...element.children].filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement &&
      !child.hasAttribute(DASHBOARD_DESIGN_VARIABLE_MARK) &&
      child.textContent === text,
  )
  const [holder] = holders
  return holder && holders.length === 1 ? designCanvasEditable(holder) : element
}

const sourceTextOf = (node: Node): string => {
  if (node.nodeType === Node.TEXT_NODE) return node.nodeValue ?? ''
  if (node.nodeType !== Node.ELEMENT_NODE) return ''
  if (node.nodeName === 'BR') return '\n'
  return Array.from(node.childNodes, sourceTextOf).join('')
}

export const designCanvasWritten = (target: HTMLElement): string =>
  designCanvasLineBreaks(sourceTextOf(target))

export const designCanvasRead = (target: HTMLElement): string => {
  const text = designCanvasWritten(target)
  return text.endsWith('\n') ? text.slice(0, -1) : text
}

const chipOf = (token: string): HTMLElement => {
  const chip = document.createElement('span')
  chip.setAttribute(
    DASHBOARD_DESIGN_VARIABLE_MARK,
    token.slice(DASHBOARD_DESIGN_CANVAS_TOKEN_START, DASHBOARD_DESIGN_CANVAS_TOKEN_END).trim(),
  )
  chip.textContent = token
  return chip
}

const lineNodes = (line: string): Node[] =>
  line.split(DASHBOARD_DESIGN_SLOT_PARTS).flatMap((part, index): Node[] => {
    if (!part) return []
    return index % 2 === 1 ? [chipOf(part)] : [document.createTextNode(part)]
  })

const textNodes = (text: string): Node[] =>
  text
    .split('\n')
    .flatMap((line, index) => [
      ...(index === 0 ? [] : [document.createElement('br')]),
      ...lineNodes(line),
    ])

export const designCanvasShowEditable = (target: HTMLElement, text: string) => {
  target.replaceChildren(
    ...textNodes(text),
    ...(text.endsWith('\n') ? [document.createElement('br')] : []),
  )
}

export const designCanvasShowCommitted = (target: HTMLElement, text: string) => {
  target.replaceChildren(...textNodes(text))
}

export const designCanvasSyncText = (root: ParentNode, body: DashboardDesignBlock[]) => {
  for (const { block } of designFlatten(body)) {
    if (!DASHBOARD_DESIGN_CANVAS_MIRRORED_KINDS.includes(block.kind)) continue
    const source = designCanvasLineBreaks(block.text ?? '')
    for (const element of designCanvasElements(root, block.id)) {
      const target = designCanvasEditable(element)
      if (!target.textContent || designCanvasWritten(target) === source) continue
      designCanvasShowCommitted(target, source)
    }
  }
}

export const designCanvasLockChips = (target: HTMLElement, locked: boolean) => {
  for (const chip of target.querySelectorAll(DASHBOARD_DESIGN_CANVAS_VARIABLES_SELECTOR)) {
    if (locked) chip.setAttribute('contenteditable', 'false')
    else chip.removeAttribute('contenteditable')
  }
}

export const designCanvasCaretAtEnd = (target: HTMLElement) => {
  const selection = document.getSelection()
  if (!selection) return
  const range = document.createRange()
  range.selectNodeContents(target)
  range.collapse(false)
  selection.removeAllRanges()
  selection.addRange(range)
}

export const designCanvasCaretAtPoint = (
  root: ShadowRoot,
  target: HTMLElement,
  point: DashboardDesignCanvasPoint,
): boolean => {
  const selection = document.getSelection()
  const position = document.caretPositionFromPoint(point.x, point.y, { shadowRoots: [root] })
  if (!selection || !position || !target.contains(position.offsetNode)) return false
  const node = position.offsetNode
  const holder = node instanceof Element ? node : node.parentElement
  const chip = holder?.closest(DASHBOARD_DESIGN_CANVAS_VARIABLES_SELECTOR) ?? null
  const range = document.createRange()
  if (chip && target.contains(chip)) range.setStartAfter(chip)
  else range.setStart(node, position.offset)
  range.collapse(true)
  selection.removeAllRanges()
  selection.addRange(range)
  return true
}

export const designCanvasInsertText = (root: ShadowRoot, text: string): boolean => {
  if (document.execCommand('insertText', false, text)) return true
  const selection = document.getSelection()
  const range = selection?.rangeCount ? selection.getRangeAt(0) : null
  if (!selection || !range || !root.contains(range.startContainer)) return false
  range.deleteContents()
  const inserted = document.createTextNode(text)
  range.insertNode(inserted)
  range.setStartAfter(inserted)
  range.collapse(true)
  selection.removeAllRanges()
  selection.addRange(range)
  return true
}

export const designCanvasModKey = (event: KeyboardEvent): boolean =>
  isMac ? event.metaKey : event.ctrlKey

export const designCanvasActionForKey = (event: KeyboardEvent): DashboardDesignAction | null => {
  const mod = designCanvasModKey(event)
  if (event.shiftKey || (isMac ? event.ctrlKey : event.metaKey)) return null
  if (!mod && !event.altKey && (event.key === 'Delete' || event.key === 'Backspace')) {
    return DASHBOARD_DESIGN_ACTIONS.REMOVE
  }
  if (mod && !event.altKey && event.key.toLowerCase() === 'd') {
    return DASHBOARD_DESIGN_ACTIONS.DUPLICATE
  }
  if (event.altKey && !mod && event.key === 'ArrowUp') return DASHBOARD_DESIGN_ACTIONS.MOVE_UP
  if (event.altKey && !mod && event.key === 'ArrowDown') return DASHBOARD_DESIGN_ACTIONS.MOVE_DOWN
  return null
}

export const designCanvasPlainKey = (event: KeyboardEvent): boolean =>
  !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey

export const designCanvasStep = (
  body: DashboardDesignBlock[],
  id: string | null,
  offset: number,
): string | null => {
  const rows = designFlatten(body)
  const index = id ? rows.findIndex((row) => row.block.id === id) : -1
  if (index === -1) return (offset > 0 ? rows[0] : rows[rows.length - 1])?.block.id ?? null
  return rows[index + offset]?.block.id ?? id
}

export const designCanvasMeasureToolbar = (
  scroller: HTMLElement,
  root: ShadowRoot,
  id: string,
): DashboardDesignCanvasPlacement | null => {
  const element = designCanvasVisibleElement(root, id)
  if (!element) return null
  const box = element.getBoundingClientRect()
  const frame = scroller.getBoundingClientRect()
  if (box.width === 0 && box.height === 0) return null
  if (box.bottom < frame.top || box.top > frame.bottom) return null
  const ceiling = Math.max(frame.height - DASHBOARD_DESIGN_CANVAS_TOOLBAR_HEIGHT, 0)
  const top = Math.min(
    Math.max(box.top - frame.top - DASHBOARD_DESIGN_CANVAS_TOOLBAR_HEIGHT, 0),
    ceiling,
  )
  const left = Math.min(Math.max(box.left - frame.left, 0), frame.width)
  return {
    id,
    top: Math.round(top),
    left: Math.round(left),
    room: Math.round(frame.width - left),
  }
}

export const designCanvasSamePlacement = (
  current: DashboardDesignCanvasPlacement | null,
  next: DashboardDesignCanvasPlacement | null,
): boolean =>
  current === next ||
  (!!current &&
    !!next &&
    current.id === next.id &&
    current.top === next.top &&
    current.left === next.left &&
    current.room === next.room)

export const designCanvasPointWithin = (element: Element, x: number, y: number): boolean => {
  const box = element.getBoundingClientRect()
  return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom
}

export const designCanvasReveal = (root: ShadowRoot, id: string) => {
  designCanvasVisibleElement(root, id)?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}

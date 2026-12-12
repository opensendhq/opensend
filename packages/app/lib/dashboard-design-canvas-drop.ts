import { DASHBOARD_DESIGN_DRAG_MOVE } from '@/constants/dashboard-design'
import {
  DASHBOARD_DESIGN_CANVAS_ABOVE,
  DASHBOARD_DESIGN_CANVAS_BELOW,
  DASHBOARD_DESIGN_CANVAS_CELL_SELECTOR,
  DASHBOARD_DESIGN_CANVAS_CELL_TAG,
  DASHBOARD_DESIGN_CANVAS_COLUMN_RULE,
  DASHBOARD_DESIGN_CANVAS_EDGE,
  DASHBOARD_DESIGN_CANVAS_GHOST,
  DASHBOARD_DESIGN_CANVAS_GHOST_BLOCKED_PARENTS,
  DASHBOARD_DESIGN_CANVAS_GHOST_KIND,
  DASHBOARD_DESIGN_CANVAS_GHOST_STRIPPED,
  DASHBOARD_DESIGN_CANVAS_GHOST_UNCLONABLE_TAGS,
  DASHBOARD_DESIGN_CANVAS_HALF,
  DASHBOARD_DESIGN_CANVAS_INSIDE_FROM,
  DASHBOARD_DESIGN_CANVAS_MARK_PREFIX,
  DASHBOARD_DESIGN_CANVAS_NO_DROP,
  DASHBOARD_DESIGN_CANVAS_POSITIONS,
  DASHBOARD_DESIGN_CANVAS_PREVIEW_ID,
  DASHBOARD_DESIGN_CANVAS_REFUSED,
  DASHBOARD_DESIGN_CANVAS_REFUSED_DROP,
  DASHBOARD_DESIGN_CANVAS_ROOT_SELECTOR,
  DASHBOARD_DESIGN_CANVAS_ROW_RULE,
  designCanvasInside,
} from '@/constants/dashboard-design-canvas'
import {
  designBlockAt,
  designBlockOfId,
  designFlatten,
  designFreshCopy,
  designIdsOf,
  designIsContainer,
  designIsLegal,
  designParentPath,
  designPathOfId,
  designRemoveAt,
  designUpdateAt,
} from '@/lib/dashboard-design'
import {
  designCanvasElement,
  designCanvasElements,
  designCanvasVisibleElement,
} from '@/lib/dashboard-design-canvas'
import { designDragCarried, designDragIsNew } from '@/lib/dashboard-design-drag'
import type {
  DashboardDesignCanvasDrop,
  DashboardDesignCanvasHintBox,
  DashboardDesignCanvasLanding,
  DashboardDesignCanvasPlace,
  DashboardDesignCanvasSource,
  DashboardDesignCanvasTarget,
} from '@/types/interfaces/dashboard-design-canvas'
import type { DashboardDesignPath } from '@/types/types/dashboard-design'
import type { DashboardDesignCanvasHint } from '@/types/types/dashboard-design-canvas'
import {
  DASHBOARD_DESIGN_BLOCK_MARK,
  DASHBOARD_DESIGN_KINDS,
} from '@repo/api/constants/dashboard-design'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'

export const designCanvasSource = (
  transfer: DataTransfer | null,
  body: DashboardDesignBlock[],
): DashboardDesignCanvasSource | null => {
  const carried = designDragCarried()
  if (carried && designDragIsNew(transfer)) return { id: null, kind: carried.kind, block: carried }
  const id = transfer?.getData(DASHBOARD_DESIGN_DRAG_MOVE) ?? ''
  const block = id ? designBlockOfId(body, id) : null
  return block ? { id, kind: block.kind, block: null } : null
}

const landingOf = (
  body: DashboardDesignBlock[],
  id: string,
): DashboardDesignCanvasLanding | null => {
  const path = designPathOfId(body, id)
  if (!path) return null
  const index = path[path.length - 1] ?? 0
  const parentPath = designParentPath(path)
  const parent = parentPath ? designBlockAt(body, parentPath) : null
  const siblings = parent ? (parent.children ?? []) : body
  return {
    parentId: parent?.id ?? null,
    prevId: siblings[index - 1]?.id ?? null,
    nextId: siblings[index + 1]?.id ?? null,
  }
}

const sameLanding = (
  one: DashboardDesignCanvasLanding | null,
  other: DashboardDesignCanvasLanding | null,
): boolean =>
  !!one &&
  !!other &&
  one.parentId === other.parentId &&
  one.prevId === other.prevId &&
  one.nextId === other.nextId

export const designCanvasLandingKey = (landing: DashboardDesignCanvasLanding): string =>
  `${landing.parentId}|${landing.prevId}|${landing.nextId}`

const blockIn = (body: DashboardDesignBlock[], path: DashboardDesignPath): DashboardDesignBlock | null =>
  path.length > 0 ? designBlockAt(body, path) : null

const parentIn = (
  body: DashboardDesignBlock[],
  path: DashboardDesignPath,
): DashboardDesignBlock | null => blockIn(body, designParentPath(path) ?? [])

const columnAbove = (
  body: DashboardDesignBlock[],
  path: DashboardDesignPath,
): DashboardDesignPath | null => {
  for (let length = path.length; length > 0; length -= 1) {
    const here = path.slice(0, length)
    const inRow = parentIn(body, here)?.kind === DASHBOARD_DESIGN_KINDS.ROW
    if (inRow && blockIn(body, here)?.kind === DASHBOARD_DESIGN_KINDS.COLUMN) return here
  }
  return null
}

const placesFor = (
  body: DashboardDesignBlock[],
  source: DashboardDesignCanvasSource,
  target: DashboardDesignCanvasTarget,
): DashboardDesignCanvasPlace[] => {
  if (!target.overId) return [{ parentId: null, index: body.length }]
  const path = designPathOfId(body, target.overId)
  const over = path ? blockIn(body, path) : null
  if (!path || !over) return []
  const parent = parentIn(body, path)
  const at = path[path.length - 1] ?? 0
  const inside = target.position === DASHBOARD_DESIGN_CANVAS_POSITIONS.INSIDE
  const wanted: DashboardDesignCanvasPlace = inside
    ? { parentId: over.id, index: target.index }
    : {
        parentId: parent?.id ?? null,
        index: target.position === DASHBOARD_DESIGN_CANVAS_POSITIONS.BEFORE ? at : at + 1,
      }

  if (source.kind === DASHBOARD_DESIGN_KINDS.COLUMN) {
    if (over.kind === DASHBOARD_DESIGN_KINDS.ROW) return [{ parentId: over.id, index: target.index }]
    const column = columnAbove(body, path)
    const row = column ? parentIn(body, column) : null
    if (!column || !row) return [wanted]
    const after =
      column.length < path.length || target.side === DASHBOARD_DESIGN_CANVAS_POSITIONS.AFTER
    return [{ parentId: row.id, index: (column[column.length - 1] ?? 0) + (after ? 1 : 0) }]
  }

  const intoRow = inside
    ? over.kind === DASHBOARD_DESIGN_KINDS.ROW
    : parent?.kind === DASHBOARD_DESIGN_KINDS.ROW
  if (!intoRow) return [wanted]
  if (over.kind === DASHBOARD_DESIGN_KINDS.COLUMN) {
    return [{ parentId: over.id, index: target.index }]
  }
  const columns = over.children ?? []
  const column = columns[Math.min(target.index, columns.length - 1)]
  return column
    ? [{ parentId: column.id, index: column.children?.length ?? 0 }]
    : [{ parentId: parent?.id ?? null, index: at }]
}

const insertedAt = (
  body: DashboardDesignBlock[],
  place: DashboardDesignCanvasPlace,
  block: DashboardDesignBlock,
): DashboardDesignBlock[] => {
  if (place.parentId === null) {
    return [...body.slice(0, place.index), block, ...body.slice(place.index)]
  }
  const path = designPathOfId(body, place.parentId)
  const parent = path ? blockIn(body, path) : null
  if (!path || !parent || !designIsContainer(parent.kind)) return body
  return designUpdateAt(body, path, (holder) => {
    const children = holder.children ?? []
    return {
      ...holder,
      children: [...children.slice(0, place.index), block, ...children.slice(place.index)],
    }
  })
}

const placedAt = (
  body: DashboardDesignBlock[],
  source: DashboardDesignCanvasSource,
  moving: DashboardDesignBlock | null,
  place: DashboardDesignCanvasPlace,
): DashboardDesignBlock[] => {
  if (moving) return insertedAt(body, place, moving)
  const fromPath = source.id ? designPathOfId(body, source.id) : null
  const block = fromPath ? blockIn(body, fromPath) : null
  if (!fromPath || !block) return body
  if (designFlatten([block]).some((row) => row.block.id === place.parentId)) return body
  const fromIndex = fromPath[fromPath.length - 1] ?? 0
  const sameParent = (parentIn(body, fromPath)?.id ?? null) === place.parentId
  const index = sameParent && fromIndex < place.index ? place.index - 1 : place.index
  return insertedAt(designRemoveAt(body, fromPath), { parentId: place.parentId, index }, block)
}

const newBlockFor = (
  body: DashboardDesignBlock[],
  source: DashboardDesignCanvasSource,
  preview: boolean,
): DashboardDesignBlock | null => {
  if (source.id || !source.block) return null
  if (preview) return { ...source.block, id: DASHBOARD_DESIGN_CANVAS_PREVIEW_ID }
  const taken = designIdsOf(body)
  return designFlatten([source.block]).some((row) => taken.has(row.block.id))
    ? designFreshCopy(source.block, taken)
    : source.block
}

export const designCanvasPlanDrop = (
  body: DashboardDesignBlock[],
  source: DashboardDesignCanvasSource,
  target: DashboardDesignCanvasTarget,
  preview: boolean,
): DashboardDesignCanvasDrop => {
  if (source.id && source.id === target.overId) return DASHBOARD_DESIGN_CANVAS_NO_DROP
  const moving = newBlockFor(body, source, preview)
  const id = source.id ?? moving?.id ?? null
  if (!id) return DASHBOARD_DESIGN_CANVAS_NO_DROP
  const held = source.id ? landingOf(body, source.id) : null
  let refused = false

  for (const place of placesFor(body, source, target)) {
    const next = placedAt(body, source, moving, place)
    const landing = next === body ? null : landingOf(next, id)
    if (!landing || sameLanding(landing, held)) continue
    if (designIsLegal(next)) return { body: next, landing, id, refused: false }
    refused = true
  }
  return refused ? DASHBOARD_DESIGN_CANVAS_REFUSED_DROP : DASHBOARD_DESIGN_CANVAS_NO_DROP
}

const stripMarks = (element: Element) => {
  for (const node of [element, ...element.querySelectorAll('*')]) {
    for (const name of node.getAttributeNames()) {
      if (
        name.startsWith(DASHBOARD_DESIGN_CANVAS_MARK_PREFIX) ||
        DASHBOARD_DESIGN_CANVAS_GHOST_STRIPPED.includes(name)
      ) {
        node.removeAttribute(name)
      }
    }
  }
}

export const designCanvasGhost = (source: HTMLElement | null, label: string): HTMLElement => {
  const ghost = document.createElement('div')
  if (source && !DASHBOARD_DESIGN_CANVAS_GHOST_UNCLONABLE_TAGS.includes(source.tagName)) {
    const copy = source.cloneNode(true)
    if (copy instanceof Element) stripMarks(copy)
    ghost.appendChild(copy)
  } else {
    ghost.setAttribute(DASHBOARD_DESIGN_CANVAS_GHOST_KIND, '')
    ghost.textContent = label
  }
  ghost.setAttribute(DASHBOARD_DESIGN_CANVAS_GHOST, '')
  ghost.setAttribute('aria-hidden', 'true')
  return ghost
}

const holdsGhost = (parent: Node | null): boolean =>
  parent instanceof ShadowRoot ||
  (parent instanceof HTMLElement &&
    !DASHBOARD_DESIGN_CANVAS_GHOST_BLOCKED_PARENTS.includes(parent.tagName))

const childHost = (element: HTMLElement): HTMLElement | null => {
  if (element.tagName === DASHBOARD_DESIGN_CANVAS_CELL_TAG) return element
  const cell = element.querySelector<HTMLElement>(DASHBOARD_DESIGN_CANVAS_CELL_SELECTOR)
  return cell && !cell.hasAttribute(DASHBOARD_DESIGN_BLOCK_MARK) ? cell : null
}

export const designCanvasPlaceGhost = (
  root: ShadowRoot,
  ghost: HTMLElement,
  landing: DashboardDesignCanvasLanding,
): boolean => {
  const next = landing.nextId ? designCanvasElements(root, landing.nextId)[0] : undefined
  if (next) {
    const parent = next.parentNode
    if (!parent || !holdsGhost(parent)) return false
    parent.insertBefore(ghost, next)
    return true
  }
  const previous = landing.prevId ? designCanvasElements(root, landing.prevId).at(-1) : undefined
  if (previous) {
    const parent = previous.parentNode
    if (!parent || !holdsGhost(parent)) return false
    parent.insertBefore(ghost, previous.nextSibling)
    return true
  }
  const parent = landing.parentId ? designCanvasElement(root, landing.parentId) : null
  if (parent) {
    const host = childHost(parent)
    if (!host) return false
    host.appendChild(ghost)
    return true
  }
  if (landing.parentId || landing.prevId || landing.nextId) return false
  const canvas = root.querySelector<HTMLElement>(DASHBOARD_DESIGN_CANVAS_ROOT_SELECTOR)
  if (!canvas) return false
  canvas.appendChild(ghost)
  return true
}

const childIndexAt = (
  root: ShadowRoot,
  block: DashboardDesignBlock,
  clientX: number,
  clientY: number,
): number => {
  const children = block.children ?? []
  const sideways = block.kind === DASHBOARD_DESIGN_KINDS.ROW
  const found = children.findIndex((child) => {
    const element = designCanvasVisibleElement(root, child.id)
    if (!element) return false
    const box = element.getBoundingClientRect()
    return sideways
      ? clientX < box.left + box.width * DASHBOARD_DESIGN_CANVAS_HALF
      : clientY < box.top + box.height * DASHBOARD_DESIGN_CANVAS_HALF
  })
  return found === -1 ? children.length : found
}

export const designCanvasTargetAt = (
  root: ShadowRoot,
  element: HTMLElement,
  clientX: number,
  clientY: number,
  body: DashboardDesignBlock[],
): DashboardDesignCanvasTarget | null => {
  const block = designBlockOfId(body, element.getAttribute(DASHBOARD_DESIGN_BLOCK_MARK))
  if (!block) return null
  const box = element.getBoundingClientRect()
  const sideways = block.kind === DASHBOARD_DESIGN_KINDS.COLUMN
  const along = sideways ? clientX - box.left : clientY - box.top
  const size = sideways ? box.width : box.height
  const side =
    along > size * DASHBOARD_DESIGN_CANVAS_HALF
      ? DASHBOARD_DESIGN_CANVAS_POSITIONS.AFTER
      : DASHBOARD_DESIGN_CANVAS_POSITIONS.BEFORE
  if (!designIsContainer(block.kind)) return { overId: block.id, position: side, side, index: 0 }

  const band = Math.min(size * DASHBOARD_DESIGN_CANVAS_INSIDE_FROM, DASHBOARD_DESIGN_CANVAS_EDGE)
  const position =
    along < band
      ? DASHBOARD_DESIGN_CANVAS_POSITIONS.BEFORE
      : along > size - band
        ? DASHBOARD_DESIGN_CANVAS_POSITIONS.AFTER
        : DASHBOARD_DESIGN_CANVAS_POSITIONS.INSIDE
  return { overId: block.id, position, side, index: childIndexAt(root, block, clientX, clientY) }
}

export const designCanvasDropElement = (
  elements: HTMLElement[],
  source: DashboardDesignCanvasSource | null,
  body: DashboardDesignBlock[],
): HTMLElement | null => {
  const [innermost] = elements
  if (source?.kind !== DASHBOARD_DESIGN_KINDS.COLUMN) return innermost ?? null
  const holder = elements.find((element) => {
    const kind = designBlockOfId(body, element.getAttribute(DASHBOARD_DESIGN_BLOCK_MARK))?.kind
    return kind === DASHBOARD_DESIGN_KINDS.COLUMN || kind === DASHBOARD_DESIGN_KINDS.ROW
  })
  return holder ?? innermost ?? null
}

export const designCanvasLandingHint = (
  scroller: HTMLElement,
  root: ShadowRoot,
  landing: DashboardDesignCanvasLanding,
  body: DashboardDesignBlock[],
): DashboardDesignCanvasHint => {
  const frame = scroller.getBoundingClientRect()
  const next = landing.nextId ? designCanvasVisibleElement(root, landing.nextId) : null
  const previous = landing.prevId ? designCanvasVisibleElement(root, landing.prevId) : null
  const holder = designBlockOfId(body, landing.parentId)
  const edge = next ?? previous
  if (edge && holder?.kind === DASHBOARD_DESIGN_KINDS.ROW) {
    const box = edge.getBoundingClientRect()
    return {
      kind: DASHBOARD_DESIGN_CANVAS_POSITIONS.INSIDE,
      top: box.top - frame.top,
      left: (next ? box.left : box.right) - frame.left,
      width: 0,
      height: box.height,
      label: designCanvasInside(holder.kind),
    }
  }
  if (edge) {
    const box = edge.getBoundingClientRect()
    return {
      kind: next
        ? DASHBOARD_DESIGN_CANVAS_POSITIONS.BEFORE
        : DASHBOARD_DESIGN_CANVAS_POSITIONS.AFTER,
      top: (next ? box.top : box.bottom) - frame.top,
      left: box.left - frame.left,
      width: box.width,
      height: 0,
      label: next ? DASHBOARD_DESIGN_CANVAS_ABOVE() : DASHBOARD_DESIGN_CANVAS_BELOW(),
    }
  }
  const element = holder ? designCanvasVisibleElement(root, holder.id) : null
  if (!holder || !element) return null
  const box = element.getBoundingClientRect()
  return {
    kind: DASHBOARD_DESIGN_CANVAS_POSITIONS.INSIDE,
    top: box.top - frame.top,
    left: box.left - frame.left,
    width: box.width,
    height: box.height,
    label: designCanvasInside(holder.kind),
  }
}

export const designCanvasRefusal = (
  scroller: HTMLElement,
  element: HTMLElement | null,
  source: DashboardDesignCanvasSource,
  body: DashboardDesignBlock[],
): DashboardDesignCanvasHintBox => {
  const frame = scroller.getBoundingClientRect()
  const box = (element ?? scroller).getBoundingClientRect()
  const over = designBlockOfId(body, element?.getAttribute(DASHBOARD_DESIGN_BLOCK_MARK) ?? null)
  const intoRow =
    over?.kind === DASHBOARD_DESIGN_KINDS.ROW && source.kind !== DASHBOARD_DESIGN_KINDS.COLUMN
  return {
    kind: DASHBOARD_DESIGN_CANVAS_POSITIONS.INSIDE,
    top: box.top - frame.top,
    left: box.left - frame.left,
    width: box.width,
    height: box.height,
    label:
      source.kind === DASHBOARD_DESIGN_KINDS.COLUMN
        ? DASHBOARD_DESIGN_CANVAS_COLUMN_RULE()
        : intoRow
          ? DASHBOARD_DESIGN_CANVAS_ROW_RULE()
          : DASHBOARD_DESIGN_CANVAS_REFUSED(),
  }
}

export const designCanvasPastContent = (
  root: ShadowRoot,
  body: DashboardDesignBlock[],
  clientY: number,
): boolean => {
  const last = body[body.length - 1]
  const element = last ? designCanvasVisibleElement(root, last.id) : null
  return !element || clientY > element.getBoundingClientRect().bottom
}

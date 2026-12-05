import { DASHBOARD_DESIGN_DRAG_MOVE } from '@/constants/dashboard-design'
import { DASHBOARD_DESIGN_CODE_TAGS } from '@/constants/dashboard-design-code'
import {
  DASHBOARD_DESIGN_DROP_POSITIONS,
  DASHBOARD_DESIGN_LAYER_EDGE_RATIO,
  DASHBOARD_DESIGN_LAYER_HALF,
  DASHBOARD_DESIGN_LAYER_PREVIEW_LIMIT,
  DASHBOARD_DESIGN_LAYER_SELECTOR,
  DASHBOARD_DESIGN_LAYER_WHITESPACE,
} from '@/constants/dashboard-design-panels'
import {
  designBlockAt,
  designBlockOfId,
  designFits,
  designFlatten,
  designFreshCopy,
  designIdsOf,
  designIsContainer,
  designNewBlock,
  designNewId,
  designPathOfId,
  designRemoveAt,
  designUpdateAt,
} from '@/lib/dashboard-design'
import {
  designDragIsMove,
  designDragIsNew,
  designDragMove,
} from '@/lib/dashboard-design-drag'
import type { DashboardDesignDuplicated } from '@/types/interfaces/dashboard-design'
import type {
  DashboardDesignLayerContext,
  DashboardDesignLayerDrop,
  DashboardDesignLayerNode,
  DashboardDesignSpot,
} from '@/types/interfaces/dashboard-design-panels'
import type { DashboardDesignPath } from '@/types/types/dashboard-design'
import type { DashboardDesignDropPosition } from '@/types/types/dashboard-design-panels'
import {
  DASHBOARD_DESIGN_DEPTH_MAX,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_NODES_MAX,
} from '@repo/api/constants/dashboard-design'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'
import type { DashboardDesignKind } from '@repo/api/types/types/dashboard-design'
import type { DragEvent as ReactDragEvent } from 'react'

export const designLayerNodes = (
  blocks: readonly DashboardDesignBlock[],
  collapsed: ReadonlySet<string>,
  depth = 0,
): DashboardDesignLayerNode[] =>
  blocks.flatMap((block, index) => {
    const children = block.children ?? []
    const open = children.length > 0 && !collapsed.has(block.id)
    const node: DashboardDesignLayerNode = {
      id: block.id,
      block,
      depth,
      index,
      count: blocks.length,
      hasChildren: children.length > 0,
      open,
    }
    return open ? [node, ...designLayerNodes(children, collapsed, depth + 1)] : [node]
  })

export const designLayerPreview = (block: DashboardDesignBlock): string => {
  const source = [block.text, block.alt, block.href, block.src].find(
    (value) => typeof value === 'string' && value.trim().length > 0,
  )
  if (!source) return ''
  const shown =
    block.kind === DASHBOARD_DESIGN_KINDS.HTML
      ? source.replace(DASHBOARD_DESIGN_CODE_TAGS, ' ')
      : source
  const flat = shown.replace(DASHBOARD_DESIGN_LAYER_WHITESPACE, ' ').trim()
  return flat.length > DASHBOARD_DESIGN_LAYER_PREVIEW_LIMIT
    ? `${flat.slice(0, DASHBOARD_DESIGN_LAYER_PREVIEW_LIMIT)}…`
    : flat
}

export const designAncestorIds = (body: DashboardDesignBlock[], id: string): string[] => {
  const path = designPathOfId(body, id)
  if (!path) return []
  const ids: string[] = []
  for (let depth = 1; depth < path.length; depth += 1) {
    const ancestor = designBlockAt(body, path.slice(0, depth))
    if (ancestor) ids.push(ancestor.id)
  }
  return ids
}

export const designContains = (
  body: DashboardDesignBlock[],
  ancestorId: string,
  id: string,
): boolean => {
  const ancestor = designPathOfId(body, ancestorId)
  const target = designPathOfId(body, id)
  if (!ancestor || !target || target.length < ancestor.length) return false
  return ancestor.every((step, depth) => target[depth] === step)
}

const heightOf = (block: DashboardDesignBlock): number =>
  1 + Math.max(0, ...(block.children ?? []).map(heightOf))

const countOf = (block: DashboardDesignBlock): number =>
  1 + (block.children ?? []).reduce((total, child) => total + countOf(child), 0)

const kindAt = (
  body: DashboardDesignBlock[],
  parent: DashboardDesignPath,
): DashboardDesignKind | null =>
  parent.length === 0 ? null : (designBlockAt(body, parent)?.kind ?? null)

export const designSpotTakes = (
  body: DashboardDesignBlock[],
  spot: DashboardDesignSpot,
  block: DashboardDesignBlock,
): boolean => {
  if (spot.parent.length > 0 && !designBlockAt(body, spot.parent)) return false
  return (
    designFits(kindAt(body, spot.parent), block.kind) &&
    spot.parent.length + heightOf(block) <= DASHBOARD_DESIGN_DEPTH_MAX
  )
}

const spotOf = (
  body: DashboardDesignBlock[],
  drop: DashboardDesignLayerDrop,
): DashboardDesignSpot | null => {
  if (!drop.overId) return { parent: [], index: body.length }
  const path = designPathOfId(body, drop.overId)
  if (!path) return null
  if (drop.position === DASHBOARD_DESIGN_DROP_POSITIONS.INSIDE) return { parent: path, index: 0 }
  const index =
    (path[path.length - 1] ?? 0) +
    (drop.position === DASHBOARD_DESIGN_DROP_POSITIONS.AFTER ? 1 : 0)
  return { parent: path.slice(0, -1), index }
}

const insertAtSpot = (
  body: DashboardDesignBlock[],
  block: DashboardDesignBlock,
  spot: DashboardDesignSpot,
): DashboardDesignBlock[] => {
  if (spot.parent.length === 0) {
    const next = [...body]
    next.splice(spot.index, 0, block)
    return next
  }
  return designUpdateAt(body, spot.parent, (parent) => {
    const children = [...(parent.children ?? [])]
    children.splice(spot.index, 0, block)
    return { ...parent, children }
  })
}

const rowAround = (body: DashboardDesignBlock[], block: DashboardDesignBlock): DashboardDesignBlock => {
  const taken = designIdsOf([...body, block])
  let id = designNewId()
  while (taken.has(id)) id = designNewId()
  return { kind: DASHBOARD_DESIGN_KINDS.ROW, id, children: [block] }
}

const formsOf = (body: DashboardDesignBlock[], block: DashboardDesignBlock): DashboardDesignBlock[] =>
  block.kind === DASHBOARD_DESIGN_KINDS.COLUMN ? [block, rowAround(body, block)] : [block]

const placedAt = (
  body: DashboardDesignBlock[],
  block: DashboardDesignBlock,
  spot: DashboardDesignSpot | null,
): DashboardDesignDuplicated | null => {
  if (!spot) return null
  if (designFlatten(body).length + countOf(block) + 1 > DASHBOARD_DESIGN_NODES_MAX) return null
  const form = formsOf(body, block).find((candidate) => designSpotTakes(body, spot, candidate))
  return form ? { body: insertAtSpot(body, form, spot), id: block.id } : null
}

export const designDropTakesNew = (
  body: DashboardDesignBlock[],
  block: DashboardDesignBlock,
  drop: DashboardDesignLayerDrop,
): boolean => {
  const spot = spotOf(body, drop)
  return Boolean(
    spot && formsOf(body, block).some((candidate) => designSpotTakes(body, spot, candidate)),
  )
}

export const designPlaceNew = (
  body: DashboardDesignBlock[],
  block: DashboardDesignBlock,
  drop: DashboardDesignLayerDrop,
): DashboardDesignDuplicated | null => placedAt(body, block, spotOf(body, drop))

export const designInsertNear = (
  body: DashboardDesignBlock[],
  block: DashboardDesignBlock,
  selectedId: string | null,
): DashboardDesignDuplicated | null => {
  const anchor = selectedId ? designPathOfId(body, selectedId) : null
  const selected = anchor ? designBlockAt(body, anchor) : null
  const spots: DashboardDesignSpot[] = []
  if (anchor && selected) {
    const after: DashboardDesignSpot = {
      parent: anchor.slice(0, -1),
      index: (anchor[anchor.length - 1] ?? 0) + 1,
    }
    const inside: DashboardDesignSpot = { parent: anchor, index: selected.children?.length ?? 0 }
    const intoRow =
      block.kind === DASHBOARD_DESIGN_KINDS.COLUMN && selected.kind === DASHBOARD_DESIGN_KINDS.ROW
    spots.push(...(intoRow ? [inside, after] : [after, inside]))
  }
  spots.push({ parent: [], index: body.length })
  for (const spot of spots) {
    const placed = placedAt(body, block, spot)
    if (placed) return placed
  }
  return null
}

export const designAddColumn = (
  body: DashboardDesignBlock[],
  id: string,
): DashboardDesignDuplicated | null => {
  const path = designPathOfId(body, id)
  const block = path ? designBlockAt(body, path) : null
  if (!path || !block) return null
  const column = designFreshCopy(
    {
      ...designNewBlock(DASHBOARD_DESIGN_KINDS.COLUMN),
      children: [designNewBlock(DASHBOARD_DESIGN_KINDS.TEXT)],
    },
    designIdsOf(body),
  )
  if (block.kind === DASHBOARD_DESIGN_KINDS.ROW) {
    return placedAt(body, column, { parent: path, index: block.children?.length ?? 0 })
  }
  if (block.kind !== DASHBOARD_DESIGN_KINDS.COLUMN) return null
  return placedAt(body, column, {
    parent: path.slice(0, -1),
    index: (path[path.length - 1] ?? 0) + 1,
  })
}

export const designMoveToDrop = (
  body: DashboardDesignBlock[],
  id: string,
  drop: DashboardDesignLayerDrop,
): DashboardDesignBlock[] => {
  if (drop.overId === id) return body
  const path = designPathOfId(body, id)
  const moving = path ? designBlockAt(body, path) : null
  if (!path || !moving) return body
  const without = designRemoveAt(body, path)
  const spot = spotOf(without, drop)
  if (!spot || !designSpotTakes(without, spot, moving)) return body
  return insertAtSpot(without, moving, spot)
}

export const designDropPosition = (
  block: DashboardDesignBlock,
  offset: number,
  height: number,
): DashboardDesignDropPosition => {
  const ratio = height > 0 ? offset / height : 0
  if (!designIsContainer(block.kind)) {
    return ratio < DASHBOARD_DESIGN_LAYER_HALF
      ? DASHBOARD_DESIGN_DROP_POSITIONS.BEFORE
      : DASHBOARD_DESIGN_DROP_POSITIONS.AFTER
  }
  if (ratio < DASHBOARD_DESIGN_LAYER_EDGE_RATIO) return DASHBOARD_DESIGN_DROP_POSITIONS.BEFORE
  if (ratio > 1 - DASHBOARD_DESIGN_LAYER_EDGE_RATIO) return DASHBOARD_DESIGN_DROP_POSITIONS.AFTER
  return DASHBOARD_DESIGN_DROP_POSITIONS.INSIDE
}

export const designLayerAccepts = (transfer: DataTransfer | null): boolean =>
  designDragIsMove(transfer) || designDragIsNew(transfer)

export const designLayerAllow = (transfer: DataTransfer) => {
  transfer.dropEffect = designDragIsNew(transfer) ? 'copy' : 'move'
}

const dropTakes = (
  body: DashboardDesignBlock[],
  held: string | null,
  carried: DashboardDesignBlock | null,
  drop: DashboardDesignLayerDrop,
): boolean => {
  if (held) return designMoveToDrop(body, held, drop) !== body
  return carried ? designDropTakesNew(body, carried, drop) : false
}

export const designLayerDropTarget = (
  body: DashboardDesignBlock[],
  held: string | null,
  carried: DashboardDesignBlock | null,
  row: DashboardDesignLayerNode,
  event: ReactDragEvent<HTMLDivElement>,
): DashboardDesignLayerDrop | null => {
  if (held && designContains(body, held, row.id)) return null
  const box = event.currentTarget.getBoundingClientRect()
  const natural = designDropPosition(row.block, event.clientY - box.top, box.height)
  const positions =
    natural === DASHBOARD_DESIGN_DROP_POSITIONS.INSIDE
      ? [natural]
      : [natural, DASHBOARD_DESIGN_DROP_POSITIONS.INSIDE]
  for (const position of positions) {
    const drop: DashboardDesignLayerDrop = { overId: row.id, position }
    if (dropTakes(body, held, carried, drop)) return drop
  }
  return null
}

export const designLayerTailTakes = (
  body: DashboardDesignBlock[],
  held: string | null,
  carried: DashboardDesignBlock | null,
): boolean =>
  dropTakes(body, held, carried, {
    overId: null,
    position: DASHBOARD_DESIGN_DROP_POSITIONS.AFTER,
  })

export const designLayerCommit = (
  { body, onChange, onSelect }: DashboardDesignLayerContext,
  target: DashboardDesignLayerDrop,
  held: string | null,
  carried: DashboardDesignBlock | null,
) => {
  if (held) {
    const next = designMoveToDrop(body, held, target)
    if (next !== body) onChange(next, held)
    return
  }
  if (!carried || designBlockOfId(body, carried.id)) return
  const placed = designPlaceNew(body, carried, target)
  if (!placed) return
  onChange(placed.body, placed.id)
  onSelect(placed.id)
}

export const designLayerHeld = (transfer: DataTransfer | null): string | null =>
  transfer?.getData(DASHBOARD_DESIGN_DRAG_MOVE) || null

export const designLayerDragStart = (id: string, event: ReactDragEvent<HTMLButtonElement>) => {
  designDragMove(event.dataTransfer, id)
  const element = event.currentTarget.closest(DASHBOARD_DESIGN_LAYER_SELECTOR)
  if (!(element instanceof HTMLElement)) return
  const box = element.getBoundingClientRect()
  event.dataTransfer.setDragImage(element, event.clientX - box.left, event.clientY - box.top)
}

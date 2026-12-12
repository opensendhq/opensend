import {
  DASHBOARD_DESIGN_ACTIONS,
  DASHBOARD_DESIGN_ID_TO,
  DASHBOARD_DESIGN_ID_LEAD,
  DASHBOARD_DESIGN_ID_RADIX,
  DASHBOARD_DESIGN_ID_FROM,
  DASHBOARD_DESIGN_LINK_KINDS,
  DASHBOARD_DESIGN_NEW_BUTTON_STYLE,
  DASHBOARD_DESIGN_NEW_HREF,
  DASHBOARD_DESIGN_NEW_IMAGE,
  DASHBOARD_DESIGN_NEW_TEXT,
  DASHBOARD_DESIGN_NEW_TEXTS,
} from '@/constants/dashboard-design'
import type {
  DashboardDesignDuplicated,
  DashboardDesignFlat,
  DashboardDesignLocation,
  DashboardDesignPlan,
} from '@/types/interfaces/dashboard-design'
import type {
  DashboardDesignAction,
  DashboardDesignChange,
  DashboardDesignPath,
} from '@/types/types/dashboard-design'
import {
  DASHBOARD_DESIGN_CONTAINER_KINDS,
  DASHBOARD_DESIGN_DEPTH_MAX,
  DASHBOARD_DESIGN_KINDS,
  DASHBOARD_DESIGN_NODES_MAX,
  DASHBOARD_DESIGN_TEXT_KINDS,
} from '@repo/api/constants/dashboard-design'
import { DASHBOARD_SLOT } from '@repo/api/constants/dashboard-emails'
import type {
  DashboardDesign,
  DashboardDesignBlock,
} from '@repo/api/types/interfaces/dashboard-design'
import type { DashboardDesignKind } from '@repo/api/types/types/dashboard-design'

export const designIsContainer = (kind: DashboardDesignKind): boolean =>
  DASHBOARD_DESIGN_CONTAINER_KINDS.includes(kind)

export const designIsText = (kind: DashboardDesignKind): boolean =>
  DASHBOARD_DESIGN_TEXT_KINDS.includes(kind)

export const designFits = (
  parent: DashboardDesignKind | null,
  kind: DashboardDesignKind,
): boolean => {
  if (parent === DASHBOARD_DESIGN_KINDS.ROW) return kind === DASHBOARD_DESIGN_KINDS.COLUMN
  if (kind === DASHBOARD_DESIGN_KINDS.COLUMN) return false
  return parent === null || designIsContainer(parent)
}

export const designNewId = (): string =>
  `${DASHBOARD_DESIGN_ID_LEAD}${Math.random()
    .toString(DASHBOARD_DESIGN_ID_RADIX)
    .slice(DASHBOARD_DESIGN_ID_FROM, DASHBOARD_DESIGN_ID_TO)}`

export const designNewBlock = (kind: DashboardDesignKind): DashboardDesignBlock => {
  const block: DashboardDesignBlock = { kind, id: designNewId() }
  if (designIsContainer(kind)) block.children = []
  const sample = DASHBOARD_DESIGN_NEW_TEXTS()[kind]
  if (designIsText(kind)) block.text = sample ?? DASHBOARD_DESIGN_NEW_TEXT()
  else if (sample !== undefined) block.text = sample
  if (DASHBOARD_DESIGN_LINK_KINDS.includes(kind)) block.href = DASHBOARD_DESIGN_NEW_HREF
  if (kind === DASHBOARD_DESIGN_KINDS.BUTTON) {
    block.style = { ...DASHBOARD_DESIGN_NEW_BUTTON_STYLE }
  }
  if (kind === DASHBOARD_DESIGN_KINDS.IMG) block.src = DASHBOARD_DESIGN_NEW_IMAGE
  return block
}

export const designFlatten = (
  body: DashboardDesignBlock[],
  path: DashboardDesignPath = [],
  depth = 0,
): DashboardDesignFlat[] =>
  body.flatMap((block, index) => {
    const here = [...path, index]
    const row: DashboardDesignFlat = { block, path: here, depth }
    return block.children?.length
      ? [row, ...designFlatten(block.children, here, depth + 1)]
      : [row]
  })

const fitsIn = (
  blocks: DashboardDesignBlock[],
  parent: DashboardDesignKind | null,
  depth: number,
): boolean =>
  blocks.every(
    (block) =>
      depth <= DASHBOARD_DESIGN_DEPTH_MAX &&
      designFits(parent, block.kind) &&
      fitsIn(block.children ?? [], block.kind, depth + 1),
  )

export const designIsLegal = (body: DashboardDesignBlock[]): boolean =>
  designFlatten(body).length <= DASHBOARD_DESIGN_NODES_MAX && fitsIn(body, null, 1)

const locate = (
  body: DashboardDesignBlock[],
  path: DashboardDesignPath,
): DashboardDesignLocation | null => {
  if (path.length === 0) return null
  let siblings = body
  for (const step of path.slice(0, -1)) {
    const parent = siblings[step]
    if (!parent?.children) return null
    siblings = parent.children
  }
  const index = path[path.length - 1] ?? -1
  return index >= 0 && index < siblings.length ? { siblings, index } : null
}

const clone = (body: DashboardDesignBlock[]): DashboardDesignBlock[] =>
  body.map((block) => ({
    ...block,
    ...(block.style ? { style: { ...block.style } } : {}),
    ...(block.phone ? { phone: { ...block.phone } } : {}),
    ...(block.dark ? { dark: { ...block.dark } } : {}),
    ...(block.children ? { children: clone(block.children) } : {}),
  }))

export const designUpdateAt = (
  body: DashboardDesignBlock[],
  path: DashboardDesignPath,
  change: DashboardDesignChange,
): DashboardDesignBlock[] => {
  const next = clone(body)
  const found = locate(next, path)
  const current = found?.siblings[found.index]
  if (!found || !current) return body
  found.siblings[found.index] = change(current)
  return next
}

export const designRemoveAt = (
  body: DashboardDesignBlock[],
  path: DashboardDesignPath,
): DashboardDesignBlock[] => {
  const next = clone(body)
  const found = locate(next, path)
  if (!found) return body
  found.siblings.splice(found.index, 1)
  return next
}

const slotsOf = (value: string | undefined): string[] =>
  value ? [...value.matchAll(DASHBOARD_SLOT)].flatMap((match) => (match[1] ? [match[1]] : [])) : []

export const designVariables = (design: DashboardDesign): string[] => {
  const found = new Set<string>(slotsOf(design.preview))
  for (const { block } of designFlatten(design.body)) {
    for (const key of [...slotsOf(block.text), ...slotsOf(block.href), ...slotsOf(block.src)]) {
      found.add(key)
    }
  }
  return [...found]
}

export const designPathOfId = (
  body: DashboardDesignBlock[],
  id: string,
): DashboardDesignPath | null =>
  designFlatten(body).find((row) => row.block.id === id)?.path ?? null

export const designBlockAt = (
  body: DashboardDesignBlock[],
  path: DashboardDesignPath,
): DashboardDesignBlock | null => {
  const found = locate(body, path)
  return found?.siblings[found.index] ?? null
}

export const designBlockOfId = (
  body: DashboardDesignBlock[],
  id: string | null,
): DashboardDesignBlock | null =>
  id === null ? null : (designFlatten(body).find((row) => row.block.id === id)?.block ?? null)

export const designSiblingCount = (
  body: DashboardDesignBlock[],
  path: DashboardDesignPath,
): number => locate(body, path)?.siblings.length ?? 0

export const designParentPath = (path: DashboardDesignPath): DashboardDesignPath | null =>
  path.length > 1 ? path.slice(0, -1) : null

const collectIds = (blocks: DashboardDesignBlock[], into: Set<string>): Set<string> => {
  for (const block of blocks) {
    into.add(block.id)
    if (block.children) collectIds(block.children, into)
  }
  return into
}

const freshId = (taken: Set<string>): string => {
  let id = designNewId()
  while (taken.has(id)) id = designNewId()
  taken.add(id)
  return id
}

export const designFreshCopy = (
  block: DashboardDesignBlock,
  taken: Set<string>,
): DashboardDesignBlock => ({
  ...block,
  id: freshId(taken),
  ...(block.style ? { style: { ...block.style } } : {}),
  ...(block.phone ? { phone: { ...block.phone } } : {}),
  ...(block.dark ? { dark: { ...block.dark } } : {}),
  ...(block.children
    ? { children: block.children.map((child) => designFreshCopy(child, taken)) }
    : {}),
})

export const designIdsOf = (body: DashboardDesignBlock[]): Set<string> =>
  collectIds(body, new Set())

export const designDuplicateAt = (
  body: DashboardDesignBlock[],
  path: DashboardDesignPath,
): DashboardDesignDuplicated | null => {
  const next = clone(body)
  const found = locate(next, path)
  const current = found?.siblings[found.index]
  if (!found || !current) return null
  const copy = designFreshCopy(current, designIdsOf(next))
  found.siblings.splice(found.index + 1, 0, copy)
  return { body: next, id: copy.id }
}

export const designMoveAmongSiblings = (
  body: DashboardDesignBlock[],
  path: DashboardDesignPath,
  offset: number,
): DashboardDesignBlock[] => {
  const next = clone(body)
  const found = locate(next, path)
  if (!found) return body
  const target = found.index + offset
  if (offset === 0 || target < 0 || target >= found.siblings.length) return body
  const [moving] = found.siblings.splice(found.index, 1)
  if (!moving) return body
  found.siblings.splice(target, 0, moving)
  return next
}

export const designPlanAction = (
  body: DashboardDesignBlock[],
  id: string,
  action: DashboardDesignAction,
): DashboardDesignPlan | null => {
  const path = designPathOfId(body, id)
  if (!path) return null
  if (action === DASHBOARD_DESIGN_ACTIONS.DUPLICATE) {
    const duplicated = designDuplicateAt(body, path)
    return duplicated ? { body: duplicated.body, select: duplicated.id } : null
  }
  if (action === DASHBOARD_DESIGN_ACTIONS.REMOVE) {
    return { body: designRemoveAt(body, path), select: null }
  }
  if (action === DASHBOARD_DESIGN_ACTIONS.SELECT_PARENT) {
    const parentPath = designParentPath(path)
    const parent = parentPath ? designBlockAt(body, parentPath) : null
    return parent ? { select: parent.id } : null
  }
  const moved = designMoveAmongSiblings(
    body,
    path,
    action === DASHBOARD_DESIGN_ACTIONS.MOVE_UP ? -1 : 1,
  )
  return moved === body ? null : { body: moved }
}

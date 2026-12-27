import { DASHBOARD_GLOBAL_SCOPE, DASHBOARD_SEARCH_FIELDS } from '#api/constants/dashboard'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_SQL_PATH_SEPARATOR,
  DASHBOARD_SQL_UPDATED_PATH,
} from '#api/constants/dashboard-sql'
import {
  DASHBOARD_DATABASE_CROWDED,
  DASHBOARD_TEXT_HEAVY,
  DASHBOARD_TEXT_PAYER_FIELD,
  DASHBOARD_TEXT_UNCOUNTED,
} from '#api/constants/dashboard-text'
import type {
  DashboardAdjustment,
  DashboardAmendment,
  DashboardGrowth,
  DashboardRow,
  DashboardRowTexts,
} from '#api/types/interfaces/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const textOf = (value: unknown): string =>
  Array.isArray(value) ? value.map(textOf).join(' ') : value == null ? '' : String(value)

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const rowValueAt = (row: DashboardRow, path: string): unknown =>
  path
    .split(DASHBOARD_SQL_PATH_SEPARATOR)
    .reduce<unknown>((node, key) => (isRecord(node) ? node[key] : undefined), row)

export const rowFieldText = (row: DashboardRow, field: string): string =>
  textOf(rowValueAt(row, field))

export const dashboardSearchText = (collection: DashboardCollection, row: DashboardRow): string =>
  DASHBOARD_SEARCH_FIELDS[collection]
    .map((field) => rowFieldText(row, field))
    .join(' ')
    .toLowerCase()

export const rowTextsOf = (
  collection: DashboardCollection,
  row: DashboardRow,
): DashboardRowTexts => ({
  search: dashboardSearchText(collection, row),
  data: JSON.stringify(row),
})

export const textsAreHeavy = ({ search, data }: DashboardRowTexts): boolean =>
  search.length + data.length >= DASHBOARD_TEXT_HEAVY

export const changeIsHeavy = ({ set }: DashboardAdjustment): boolean =>
  JSON.stringify(set ?? {}).length >= DASHBOARD_TEXT_HEAVY

export const payerOf = (collection: DashboardCollection, row: DashboardRow): string | null => {
  if (DASHBOARD_TEXT_UNCOUNTED.includes(collection)) return null
  const payer =
    collection === DASHBOARD_COLLECTIONS.ACTIVITY
      ? rowFieldText(row, DASHBOARD_TEXT_PAYER_FIELD)
      : row.workspaceId
  return payer && payer !== DASHBOARD_GLOBAL_SCOPE ? payer : null
}

export const growthTally = (): DashboardGrowth => {
  const grown = new Map<string, number>()
  let size = 0
  return {
    add: (workspaceId, bytes) => {
      if (workspaceId && bytes > 0) grown.set(workspaceId, (grown.get(workspaceId) ?? 0) + bytes)
    },
    release: (workspaceId, bytes) => {
      grown.set(workspaceId, (grown.get(workspaceId) ?? 0) - bytes)
    },
    of: (workspaceId) => grown.get(workspaceId) ?? 0,
    take: (workspaceId) => {
      const bytes = grown.get(workspaceId) ?? 0
      grown.delete(workspaceId)
      return bytes
    },
    over: (bytes) =>
      [...grown].flatMap(([workspaceId, held]) => (Math.abs(held) >= bytes ? [workspaceId] : [])),
    sized: (bytes) => {
      if (typeof bytes === 'number') size = bytes
    },
    size: () => size,
    crowded: () => size >= DASHBOARD_DATABASE_CROWDED,
  }
}

const changeAt = (
  target: Record<string, unknown>,
  path: string,
  next: (current: unknown) => unknown,
): void => {
  const keys = path.split(DASHBOARD_SQL_PATH_SEPARATOR)
  const last = keys.pop() ?? ''
  const owner = keys.reduce((node, key) => {
    const inner = node[key]
    const made = isRecord(inner) ? inner : {}
    node[key] = made
    return made
  }, target)
  owner[last] = next(owner[last])
}

const numberAt = (row: DashboardRow, path: string): number => {
  const held = rowValueAt(row, path)
  return typeof held === 'number' ? held : 0
}

export const rowHolds = (row: DashboardRow, change: DashboardAmendment): boolean =>
  Object.entries(change.when ?? {}).every(
    ([path, value]) => (rowValueAt(row, path) ?? null) === value,
  ) &&
  Object.entries(change.within ?? {}).every(
    ([path, most]) => numberAt(row, path) + (change.add?.[path] ?? 0) <= most,
  )

export const movedOnAt = (at: number, before: number): number => Math.max(at, before + 1)

export const adjustedRow = <Row extends DashboardRow>(row: Row, change: DashboardAmendment): Row => {
  const next = structuredClone(row) as unknown as Record<string, unknown>
  for (const [path, amount] of Object.entries(change.add ?? {})) {
    const least = change.floor?.[path] ?? Number.NEGATIVE_INFINITY
    changeAt(next, path, (current) =>
      Math.max(least, (typeof current === 'number' ? current : 0) + amount),
    )
  }
  for (const [path, value] of Object.entries(change.set ?? {})) {
    changeAt(next, path, () => structuredClone(value))
  }
  next[DASHBOARD_SQL_UPDATED_PATH] = movedOnAt(change.at, row.updatedAt)
  return next as unknown as Row
}

export const firstAdjustedRow = <Row extends DashboardRow>(
  row: Row,
  change: DashboardAmendment,
): Row => ({ ...adjustedRow(row, change), updatedAt: change.at })

export const rowsByWorkspace = <Row extends DashboardRow>(rows: Row[]): Map<string, Row[]> => {
  const groups = new Map<string, Row[]>()
  for (const row of rows) {
    const group = groups.get(row.workspaceId)
    if (group) group.push(row)
    else groups.set(row.workspaceId, [row])
  }
  return groups
}

export const rowsInTurns = <Row extends DashboardRow>(rows: Row[]): Row[] => {
  const groups = [
    ...rowsByWorkspace(rows.toSorted((first, second) => first.createdAt - second.createdAt)).values(),
  ]
  const longest = Math.max(0, ...groups.map((group) => group.length))
  return Array.from({ length: longest }, (_, turn) =>
    groups.flatMap((group) => group[turn] ?? []),
  ).flat()
}

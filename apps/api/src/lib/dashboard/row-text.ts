import { DASHBOARD_SEARCH_FIELDS } from '#api/constants/dashboard'
import {
  DASHBOARD_SQL_PATH_SEPARATOR,
  DASHBOARD_SQL_UPDATED_PATH,
} from '#api/constants/dashboard-sql'
import type { DashboardAmendment, DashboardRow } from '#api/types/interfaces/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const textOf = (value: unknown): string =>
  Array.isArray(value) ? value.map(textOf).join(' ') : value == null ? '' : String(value)

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const valueAt = (row: DashboardRow, path: string): unknown =>
  path
    .split(DASHBOARD_SQL_PATH_SEPARATOR)
    .reduce<unknown>((node, key) => (isRecord(node) ? node[key] : undefined), row)

export const rowFieldText = (row: DashboardRow, field: string): string =>
  textOf(valueAt(row, field))

export const dashboardSearchText = (collection: DashboardCollection, row: DashboardRow): string =>
  DASHBOARD_SEARCH_FIELDS[collection]
    .map((field) => rowFieldText(row, field))
    .join(' ')
    .toLowerCase()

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
  const held = valueAt(row, path)
  return typeof held === 'number' ? held : 0
}

export const rowHolds = (row: DashboardRow, change: DashboardAmendment): boolean =>
  Object.entries(change.when ?? {}).every(
    ([path, value]) => (valueAt(row, path) ?? null) === value,
  ) &&
  Object.entries(change.within ?? {}).every(
    ([path, most]) => numberAt(row, path) + (change.add?.[path] ?? 0) <= most,
  )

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
  next[DASHBOARD_SQL_UPDATED_PATH] = change.at
  return next as unknown as Row
}

import { DASHBOARD_SEARCH_FIELDS } from '#api/constants/dashboard'
import {
  DASHBOARD_SQL_PATH_SEPARATOR,
  DASHBOARD_SQL_UPDATED_PATH,
} from '#api/constants/dashboard-sql'
import type { DashboardAdjustment, DashboardRow } from '#api/types/interfaces/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const textOf = (value: unknown): string =>
  Array.isArray(value) ? value.map(textOf).join(' ') : value == null ? '' : String(value)

export const rowFieldText = (row: DashboardRow, field: string): string =>
  textOf((row as unknown as Record<string, unknown>)[field])

export const dashboardSearchText = (collection: DashboardCollection, row: DashboardRow): string =>
  DASHBOARD_SEARCH_FIELDS[collection]
    .map((field) => rowFieldText(row, field))
    .join(' ')
    .toLowerCase()

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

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

export const adjustedRow = <Row extends DashboardRow>(row: Row, change: DashboardAdjustment): Row => {
  const next = structuredClone(row) as unknown as Record<string, unknown>
  for (const [path, amount] of Object.entries(change.add ?? {})) {
    changeAt(next, path, (current) => (typeof current === 'number' ? current : 0) + amount)
  }
  for (const [path, value] of Object.entries(change.set ?? {})) {
    changeAt(next, path, () => structuredClone(value))
  }
  next[DASHBOARD_SQL_UPDATED_PATH] = change.at
  return next as unknown as Row
}

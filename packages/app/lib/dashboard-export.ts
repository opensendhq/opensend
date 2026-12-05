import {
  DASHBOARD_EXPORT_DAY_LENGTH,
  DASHBOARD_EXPORT_EXTENSION,
  DASHBOARD_EXPORT_HIDDEN_COLUMNS,
  DASHBOARD_EXPORT_MAX_ROWS,
} from '@/constants/dashboard-export'
import { DASHBOARD_LIST_LIMIT } from '@/constants/dashboard-live'
import type {
  DashboardExportPage,
  DashboardExportWindow,
} from '@/types/interfaces/dashboard-export'

export const dashboardExportRows = async (
  page: (window: DashboardExportWindow) => Promise<DashboardExportPage>,
): Promise<Record<string, unknown>[]> => {
  const rows: Record<string, unknown>[] = []
  let cursor: string | undefined
  while (rows.length < DASHBOARD_EXPORT_MAX_ROWS) {
    const result = await page({ limit: DASHBOARD_LIST_LIMIT, offset: rows.length, cursor })
    for (const row of result.data) rows.push({ ...row })
    const more = result.hasMore ?? (result.total !== undefined && rows.length < result.total)
    if (!more || result.data.length === 0) break
    cursor = result.next ?? undefined
  }
  return rows.slice(0, DASHBOARD_EXPORT_MAX_ROWS)
}

export const dashboardExportColumns = (rows: Record<string, unknown>[]): string[] => {
  const columns = new Set<string>()
  for (const row of rows) for (const column of Object.keys(row)) columns.add(column)
  return [...columns].filter((column) => !DASHBOARD_EXPORT_HIDDEN_COLUMNS.includes(column))
}

export const dashboardExportFile = (name: string, now: Date): string =>
  `${name}-${now.toISOString().slice(0, DASHBOARD_EXPORT_DAY_LENGTH)}.${DASHBOARD_EXPORT_EXTENSION}`

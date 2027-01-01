import {
  DASHBOARD_EXPORT_DAY_LENGTH,
  DASHBOARD_EXPORT_EXTENSION,
  DASHBOARD_EXPORT_HIDDEN_COLUMNS,
  DASHBOARD_EXPORT_MAX_ROWS,
  DASHBOARD_EXPORT_PAGES_AT_ONCE,
} from '@/constants/dashboard-export'
import type { DashboardExportPage } from '@/types/interfaces/dashboard-export'
import { DASHBOARD_LIST_LIMIT } from '@/constants/dashboard-list-windows'
import type { DashboardExportAsk } from '@/types/types/dashboard-export'
import { inLanes } from '@repo/api/lanes'

const pagesByCursor = async (
  page: DashboardExportAsk,
  first: DashboardExportPage,
): Promise<DashboardExportPage[]> => {
  const pages = [first]
  let last = first
  let held = first.data.length
  let goesOn = last.hasMore && (held > 0 || Boolean(last.next))
  while (goesOn && held < DASHBOARD_EXPORT_MAX_ROWS) {
    const before = last
    last = await page({
      limit: DASHBOARD_LIST_LIMIT,
      offset: held,
      cursor: before.next ?? undefined,
    })
    held += last.data.length
    pages.push(last)
    const moved = Boolean(last.next) && last.next !== before.next
    goesOn = last.hasMore && (last.data.length > 0 || moved)
  }
  return pages
}

const pagesByOffset = async (
  page: DashboardExportAsk,
  first: DashboardExportPage,
  total: number,
): Promise<DashboardExportPage[]> => {
  const pages = Math.ceil(Math.min(total, DASHBOARD_EXPORT_MAX_ROWS) / DASHBOARD_LIST_LIMIT)
  const offsets = Array.from({ length: pages }, (_, place) => place * DASHBOARD_LIST_LIMIT).slice(1)
  const rest = await inLanes(offsets, DASHBOARD_EXPORT_PAGES_AT_ONCE, (offset) =>
    page({ limit: DASHBOARD_LIST_LIMIT, offset }),
  )
  return [first, ...rest]
}

export const dashboardExportRows = async (
  page: DashboardExportAsk,
): Promise<Record<string, unknown>[]> => {
  const first = await page({ limit: DASHBOARD_LIST_LIMIT, offset: 0 })
  const pages = await (first.total === undefined
    ? pagesByCursor(page, first)
    : pagesByOffset(page, first, first.total))
  const rows = pages.flatMap(({ data }) => data.map((row) => ({ ...row })))
  return rows.slice(0, DASHBOARD_EXPORT_MAX_ROWS)
}

export const dashboardExportColumns = (rows: Record<string, unknown>[]): string[] => {
  const columns = new Set<string>()
  for (const row of rows) for (const column of Object.keys(row)) columns.add(column)
  return [...columns].filter((column) => !DASHBOARD_EXPORT_HIDDEN_COLUMNS.includes(column))
}

export const dashboardExportFile = (name: string, now: Date): string =>
  `${name}-${now.toISOString().slice(0, DASHBOARD_EXPORT_DAY_LENGTH)}.${DASHBOARD_EXPORT_EXTENSION}`

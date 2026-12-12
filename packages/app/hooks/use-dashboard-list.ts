import { DASHBOARD_LIST_OFFSET_MAX, DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { useDashboardParams } from '@/hooks/use-dashboard-params'
import { useDashboardSearch } from '@/hooks/use-dashboard-search'
import { listPageOf, listPageSizeOf } from '@/lib/list-params'
import type { DashboardListState } from '@/types/interfaces/dashboard-live'
import { DEFAULT_PAGE_SIZE } from '@repo/ui/constants/lib'

export function useDashboardList(): DashboardListState {
  const { query, setQuery, search } = useDashboardSearch()
  const { params, change } = useDashboardParams()
  const page = listPageOf(params.get(DASHBOARD_LIST_PARAMS.PAGE), DASHBOARD_LIST_OFFSET_MAX)
  const pageSize = listPageSizeOf(params.get(DASHBOARD_LIST_PARAMS.SIZE))
  const setPage = (next: number): void =>
    change({ [DASHBOARD_LIST_PARAMS.PAGE]: next > 1 ? String(next) : '' })

  return {
    query,
    setQuery,
    search,
    page,
    setPage,
    pageSize,
    setPageSize: (size) =>
      change({
        [DASHBOARD_LIST_PARAMS.SIZE]: size === DEFAULT_PAGE_SIZE ? '' : String(size),
        [DASHBOARD_LIST_PARAMS.PAGE]: '',
      }),
    window: { limit: pageSize, offset: (page - 1) * pageSize },
    first:
      <Value>(set: (value: Value) => void) =>
      (value: Value) => {
        set(value)
        setPage(1)
      },
  }
}

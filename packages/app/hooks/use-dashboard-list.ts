import type { DashboardListState } from '@/types/interfaces/dashboard-live'
import { useDashboardSearch } from '@/hooks/use-dashboard-search'
import { DEFAULT_PAGE_SIZE } from '@repo/ui/constants/lib'
import type { PageSize } from '@repo/ui/types/types/lib'
import { useState } from 'react'

export function useDashboardList(): DashboardListState {
  const { query, setQuery, search } = useDashboardSearch()
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState<PageSize>(DEFAULT_PAGE_SIZE)

  const first =
    <Value>(set: (value: Value) => void) =>
    (value: Value) => {
      set(value)
      setPage(1)
    }

  return {
    query,
    setQuery: first(setQuery),
    search,
    page,
    setPage,
    pageSize,
    setPageSize: first(setPageSize),
    window: { limit: pageSize, offset: (page - 1) * pageSize },
    first,
  }
}

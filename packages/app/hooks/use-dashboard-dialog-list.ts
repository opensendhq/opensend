import { DASHBOARD_SEARCH_DELAY_MS } from '@/constants/dashboard-live'
import type { DashboardListState } from '@/types/interfaces/dashboard-live'
import { DEFAULT_PAGE_SIZE } from '@repo/ui/constants/lib'
import { useDebouncedValue } from '@repo/ui/hooks/use-debounced-value'
import type { PageSize } from '@repo/ui/types/types/lib'
import { useState } from 'react'

export function useDashboardDialogList(): DashboardListState {
  const [query, setQuery] = useState('')
  const settled = useDebouncedValue(query.trim(), DASHBOARD_SEARCH_DELAY_MS)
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
    search: settled || undefined,
    page,
    setPage,
    pageSize,
    setPageSize: first(setPageSize),
    window: { limit: pageSize, offset: (page - 1) * pageSize },
    first,
  }
}

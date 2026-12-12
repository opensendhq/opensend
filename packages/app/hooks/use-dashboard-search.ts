import { DASHBOARD_SEARCH_DELAY_MS } from '@/constants/dashboard-live'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { useDashboardParams } from '@/hooks/use-dashboard-params'
import type { DashboardSearchState } from '@/types/interfaces/dashboard-live'
import { useDebouncedValue } from '@repo/ui/hooks/use-debounced-value'
import { useEffect, useRef, useState } from 'react'

export function useDashboardSearch(): DashboardSearchState {
  const { params, change } = useDashboardParams()
  const written = params.get(DASHBOARD_LIST_PARAMS.SEARCH) ?? ''
  const [query, setQuery] = useState(written)
  const settled = useDebouncedValue(query.trim(), DASHBOARD_SEARCH_DELAY_MS)
  const kept = useRef(written)

  useEffect(() => {
    if (settled === kept.current) return
    kept.current = settled
    change({ [DASHBOARD_LIST_PARAMS.SEARCH]: settled, [DASHBOARD_LIST_PARAMS.PAGE]: '' })
  }, [settled, change])

  useEffect(() => {
    if (written === kept.current) return
    kept.current = written
    setQuery(written)
  }, [written])

  return { query, setQuery, search: written || undefined }
}

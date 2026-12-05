import { DASHBOARD_SEARCH_DELAY_MS } from '@/constants/dashboard-live'
import type { DashboardSearchState } from '@/types/interfaces/dashboard-live'
import { useDebouncedValue } from '@repo/ui/hooks/use-debounced-value'
import { useState } from 'react'

export function useDashboardSearch(): DashboardSearchState {
  const [query, setQuery] = useState('')
  const settled = useDebouncedValue(query.trim(), DASHBOARD_SEARCH_DELAY_MS)
  return { query, setQuery, search: settled || undefined }
}

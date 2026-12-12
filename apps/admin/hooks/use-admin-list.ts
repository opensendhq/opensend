import { ADMIN_PAGE_PARAMS, ADMIN_SEARCH_DELAY_MS } from '@/constants/admin-data'
import { useAdminParams } from '@/hooks/use-admin-params'
import { adminPageOf, adminPageSizeOf } from '@/lib/admin-params'
import type { AdminListState } from '@/types/interfaces/admin-data'
import { ADMIN_QUERY } from '@repo/api/constants/admin-contract'
import { DEFAULT_PAGE_SIZE } from '@repo/ui/constants/lib'
import { useDebouncedValue } from '@repo/ui/hooks/use-debounced-value'
import { useEffect, useRef, useState } from 'react'

export function useAdminList(filters: string[] = []): AdminListState {
  const { params, change } = useAdminParams()
  const search = params.get(ADMIN_QUERY.SEARCH) ?? ''
  const [query, setQuery] = useState(search)
  const settled = useDebouncedValue(query.trim(), ADMIN_SEARCH_DELAY_MS)
  const written = useRef(search)

  useEffect(() => {
    if (settled === written.current) return
    written.current = settled
    change({ [ADMIN_QUERY.SEARCH]: settled, [ADMIN_PAGE_PARAMS.PAGE]: '' })
  }, [settled, change])

  useEffect(() => {
    if (search === written.current) return
    written.current = search
    setQuery(search)
  }, [search])

  const page = adminPageOf(params.get(ADMIN_PAGE_PARAMS.PAGE))
  const pageSize = adminPageSizeOf(params.get(ADMIN_PAGE_PARAMS.SIZE))

  return {
    query,
    setQuery,
    search,
    page,
    setPage: (next) => change({ [ADMIN_PAGE_PARAMS.PAGE]: next > 1 ? String(next) : '' }),
    pageSize,
    setPageSize: (size) =>
      change({
        [ADMIN_PAGE_PARAMS.SIZE]: size === DEFAULT_PAGE_SIZE ? '' : String(size),
        [ADMIN_PAGE_PARAMS.PAGE]: '',
      }),
    window: { limit: pageSize, offset: (page - 1) * pageSize },
    filterOf: (name) => params.get(name) ?? '',
    setFilter: (name, value) => change({ [name]: value, [ADMIN_PAGE_PARAMS.PAGE]: '' }),
    narrowed: Boolean(search) || filters.some((name) => Boolean(params.get(name))),
  }
}

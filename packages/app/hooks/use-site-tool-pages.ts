import type { SiteToolPages } from '@/types/interfaces/site-tool-pages'
import { DEFAULT_PAGE_SIZE, FIRST_PAGE } from '@repo/ui/constants/lib'
import { clampPage, pageCount } from '@repo/ui/lib/pagination'
import type { PageSize } from '@repo/ui/types/types/lib'
import { useState } from 'react'

export function useSiteToolPages<T>(items: T[]): SiteToolPages<T> {
  const [wanted, setWanted] = useState(FIRST_PAGE)
  const [pageSize, setPageSize] = useState<PageSize>(DEFAULT_PAGE_SIZE)
  const total = items.length
  const page = clampPage(wanted, total, pageSize)
  const offset = (page - 1) * pageSize

  return {
    shown: items.slice(offset, offset + pageSize),
    restart: () => setWanted(FIRST_PAGE),
    pagination:
      total > DEFAULT_PAGE_SIZE
        ? {
            page,
            pageSize,
            offset,
            total,
            pageCount: pageCount(total, pageSize),
            isCorrecting: false,
            onPage: setWanted,
            onPageSize: (size) => {
              setPageSize(size)
              setWanted(FIRST_PAGE)
            },
          }
        : undefined,
  }
}

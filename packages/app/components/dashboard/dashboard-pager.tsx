import type { DashboardPagerProps } from '@/types/interfaces/dashboard-live'
import { Pagination } from '@repo/ui/components/pagination'
import { useEffect } from 'react'

export function DashboardPager({ list, total, failed, noun }: DashboardPagerProps) {
  const { page, pageSize, setPage } = list
  const last = Math.max(1, Math.ceil((total ?? 0) / pageSize))

  useEffect(() => {
    if (total !== undefined && page > last) setPage(last)
  }, [last, page, setPage, total])

  if (failed || !total) return null

  return (
    <Pagination
      page={page}
      pageSize={pageSize}
      total={total}
      onPage={setPage}
      onPageSize={list.setPageSize}
      noun={noun}
    />
  )
}

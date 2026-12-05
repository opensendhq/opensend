import { FIRST_PAGE } from '#ui/constants/lib'
import type { PageItem } from '#ui/types/interfaces/lib'

export const pageCount = (total: number, pageSize: number) =>
  Math.max(1, Math.ceil(Math.max(0, total) / Math.max(1, pageSize)))

export const clampPage = (page: number, total: number, pageSize: number) =>
  Math.min(Math.max(1, Math.floor(page) || 1), pageCount(total, pageSize))

export const expectedRows = (
  count: number | undefined,
  pageSize: number,
  offset = 0,
): number | undefined =>
  count === undefined ? undefined : Math.max(0, Math.min(count - Math.max(0, offset), pageSize))

export const pageRange = (page: number, pageSize: number, total: number) => {
  const safeTotal = Math.max(0, total)
  if (safeTotal === 0) return { from: 0, to: 0 }
  const current = clampPage(page, safeTotal, pageSize)
  const from = (current - 1) * pageSize + 1
  return { from, to: Math.min(current * pageSize, safeTotal) }
}

const numbered = (page: number) => ({ key: `page-${page}`, page })

export const pageItems = (
  page: number,
  pages: number,
  siblings: number,
  maxNumbers: number,
): PageItem[] => {
  if (pages <= maxNumbers) {
    return Array.from({ length: pages }, (_unused, index) => numbered(index + 1))
  }

  const last = pages
  const start = Math.max(FIRST_PAGE + 1, page - siblings)
  const end = Math.min(last - 1, page + siblings)

  const middle: PageItem[] = []
  for (let value = start; value <= end; value++) middle.push(numbered(value))

  return [
    numbered(FIRST_PAGE),
    ...(start > FIRST_PAGE + 1 ? [{ key: 'gap-start', page: null }] : []),
    ...middle,
    ...(end < last - 1 ? [{ key: 'gap-end', page: null }] : []),
    numbered(last),
  ]
}

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#ui/components/select'
import { PAGINATION_MAX_NUMBERS, PAGINATION_SIBLINGS } from '#ui/constants/ui'
import { pageCount, pageItems, pageRange } from '#ui/lib/pagination'
import type { PaginationProps } from '#ui/types/interfaces/ui'
import type { PageSize } from '#ui/types/types/lib'
import { PAGE_SIZES } from '#ui/constants/lib'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '#ui/lib/utils'
import { PaginationPages } from '#ui/components/pagination/pagination-pages'
import { PaginationSummary } from '#ui/components/pagination/pagination-summary'

export function Pagination({
  page,
  pageSize,
  total,
  onPage,
  onPageSize,
  pageSizes = PAGE_SIZES,
  noun = m['app.pagination.rows'](),
  isLoading = false,
  className,
}: PaginationProps) {
  const pages = pageCount(total, pageSize)
  const { from, to } = pageRange(page, pageSize, total)

  const numbers = pageItems(page, pages, PAGINATION_SIBLINGS, PAGINATION_MAX_NUMBERS)

  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-x-4 gap-y-2', className)}>
      <PaginationSummary isLoading={isLoading} total={total} noun={noun} from={from} to={to} />

      <div className="flex flex-wrap items-center gap-1.5">
        <Select
          value={String(pageSize)}
          disabled={isLoading}
          onValueChange={(next) => onPageSize(Number(next) as PageSize)}
        >
          <SelectTrigger
            aria-label={m['app.pagination.rowsPerPage']()}
            className="text-muted-foreground hover:text-foreground hover:bg-accent bg-card w-auto gap-1.5 text-[12.5px] shadow-none ds:text-support"
            size="sm"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="z-99999">
            {pageSizes.map((size) => (
              <SelectItem key={size} value={String(size)} className="text-support ds:text-sm">
                {m['app.pagination.perPage']({ size })}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <PaginationPages
          isLoading={isLoading}
          page={page}
          onPage={onPage}
          numbers={numbers}
          pages={pages}
        />
      </div>
    </div>
  )
}

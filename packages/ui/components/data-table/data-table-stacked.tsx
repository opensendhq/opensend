import { STACKED_BELOW } from '#ui/constants/ui'
import type { DataTableStackedProps } from '#ui/types/interfaces/ui'
import { cn } from '#ui/lib/utils'

export function DataTableStacked<T>({ columns, item }: DataTableStackedProps<T>) {
  return (
    <div className="text-muted-foreground flex min-w-0 gap-x-2 text-xs font-normal leading-4 @max-xs:flex-col">
      {columns.map((column) => {
        const content = column.stacked?.(item)
        if (!content || !column.hideBelow) return null

        return (
          <span
            key={column.id}
            className={cn(
              'mt-0.5 min-w-0 truncate not-first:shrink-0',
              STACKED_BELOW[column.hideBelow],
            )}
          >
            <span className="sr-only">{column.header}: </span>
            {content}
          </span>
        )
      })}
    </div>
  )
}

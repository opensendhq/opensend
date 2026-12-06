import {
  DATA_CELL_KINDS,
  DATA_COLUMN_ALIGNS,
  DATA_TABLE_GRIDDED_HEAD_ROW_CLASS,
  DATA_TABLE_HEAD_ROW_CLASS,
  DATA_TABLE_SELECT_CELL,
  HIDE_BELOW,
  KIND,
} from '#ui/constants/ui'
import type { DataTableHeadProps } from '#ui/types/interfaces/ui'
import { m } from '@repo/messages/paraglide/messages'
import { Checkbox } from '#ui/components/checkbox'
import { cn } from '#ui/lib/utils'

export function DataTableHead<T>({ columns, selection, fill, gridded }: DataTableHeadProps<T>) {
  return (
    <thead className={cn(fill && 'bg-card sticky top-0 z-10')}>
      <tr className={gridded ? DATA_TABLE_GRIDDED_HEAD_ROW_CLASS : DATA_TABLE_HEAD_ROW_CLASS}>
        {selection && (
          <th scope="col" className={cn(DATA_TABLE_SELECT_CELL, 'py-2.5')}>
            <Checkbox
              checked={
                selection.allSelected ? true : selection.someSelected ? 'indeterminate' : false
              }
              onCheckedChange={selection.toggleAll}
              disabled={selection.total === 0}
              aria-label={m['app.bulkActionBar.selectAll']()}
              className="align-middle"
            />
          </th>
        )}
        {columns.map((column) => {
          const kind = KIND[column.kind ?? DATA_CELL_KINDS.TEXT]
          const align = column.align ?? kind.align
          return (
            <th
              key={column.id}
              scope="col"
              className={cn(
                'whitespace-nowrap px-4 py-2.5 font-medium',
                align === DATA_COLUMN_ALIGNS.END ? 'text-right' : 'text-left',
                kind.floating,
                column.width,
                column.hideBelow && HIDE_BELOW[column.hideBelow],
              )}
            >
              {column.header || <span className="sr-only">{column.headerLabel ?? ''}</span>}
            </th>
          )
        })}
      </tr>
    </thead>
  )
}

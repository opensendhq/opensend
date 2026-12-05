import {
  DATA_CELL_KINDS,
  DATA_TABLE_SELECT_CELL,
  HIDE_BELOW,
  KIND,
  PLACEHOLDER_INERT_CLASS,
} from '#ui/constants/ui'
import type { DataTableGhostRowProps } from '#ui/types/interfaces/ui'
import { Skeleton } from '#ui/components/skeleton'
import { cn } from '#ui/lib/utils'
import { DataTableGhost } from '#ui/components/data-table/data-table-ghost'

export function DataTableGhostRow<T>({ rowIndex, columns, selection }: DataTableGhostRowProps<T>) {
  return (
    <tr className={cn('border-t', PLACEHOLDER_INERT_CLASS)}>
      {selection && (
        <td className={cn(DATA_TABLE_SELECT_CELL, 'py-3')}>
          <Skeleton className="size-4 rounded-sm" />
        </td>
      )}
      {columns.map((column) => {
        const kindName = column.kind ?? DATA_CELL_KINDS.TEXT
        return (
          <td
            key={column.id}
            className={cn(
              'px-4 py-3',
              KIND[kindName].size,
              KIND[kindName].floating,
              column.width,
              column.hideBelow && HIDE_BELOW[column.hideBelow],
            )}
          >
            <DataTableGhost
              kind={kindName}
              row={rowIndex}
              align={column.align ?? KIND[kindName].align}
            />
          </td>
        )
      })}
    </tr>
  )
}

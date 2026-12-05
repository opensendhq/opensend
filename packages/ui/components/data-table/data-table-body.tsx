import type { DataTableBodyProps } from '#ui/types/interfaces/ui'
import { keepShiftClickFromSelectingText } from '#ui/lib/selection'
import { DataTableGhostRow } from '#ui/components/data-table/data-table-ghost-row'
import { DataTableRow } from '#ui/components/data-table/data-table-row'

export function DataTableBody<T>({ table, waiting, picking, ghostRows }: DataTableBodyProps<T>) {
  const { items, columns, itemKey, selection } = table

  return (
    <tbody onMouseDownCapture={picking ? keepShiftClickFromSelectingText : undefined}>
      {waiting
        ? ghostRows.map((key, rowIndex) => (
            <DataTableGhostRow key={key} rowIndex={rowIndex} columns={columns} selection={selection} />
          ))
        : items?.map((item, index) => {
            const rowKey = itemKey(item, index)
            return (
              <DataTableRow
                key={rowKey}
                item={item}
                index={index}
                rowKey={rowKey}
                table={table}
                picking={picking}
              />
            )
          })}
    </tbody>
  )
}

import { DATA_TABLE_SELECT_CELL } from '#ui/constants/ui'
import type { DataTableSelectCellProps } from '#ui/types/interfaces/ui'
import { RowSelectCheckbox } from '#ui/components/row-select-checkbox'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '#ui/lib/utils'

export function DataTableSelectCell<T>({
  item,
  rowKey,
  picked,
  locked,
  selection,
  selectLabel,
  unselectableReason,
}: DataTableSelectCellProps<T>) {
  return (
    <td
      className={cn(DATA_TABLE_SELECT_CELL, 'relative z-[1] py-3')}
      onClick={(event) => {
        event.stopPropagation()
        if (event.target !== event.currentTarget || locked) return
        selection.toggle(rowKey, { range: event.shiftKey })
      }}
    >
      <RowSelectCheckbox
        checked={picked}
        label={m['app.dataTable.selectRow']({
          name: selectLabel?.(item) ?? rowKey,
        })}
        unavailable={locked}
        reason={locked ? unselectableReason?.(item) : undefined}
        className="align-middle"
        onToggle={(options) => selection.toggle(rowKey, options)}
      />
    </td>
  )
}

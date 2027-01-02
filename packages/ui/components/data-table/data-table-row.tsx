import {
  DATA_ROW_TONES,
  DATA_TABLE_ROW_HOVER_CLASS,
  DATA_TABLE_ROW_PICKED_CLASS,
} from '#ui/constants/ui'
import type { DataTableRowProps } from '#ui/types/interfaces/ui'
import { pickRowOnClick } from '#ui/lib/selection'
import { cn } from '#ui/lib/utils'
import { DataTableSelectCell } from '#ui/components/data-table/data-table-select-cell'
import { DataTableCell } from '#ui/components/data-table/data-table-cell'

export function DataTableRow<T>({ item, index, rowKey, table, picking }: DataTableRowProps<T>) {
  const {
    columns,
    rowHref,
    rowState,
    onRowClick,
    rowLabel,
    rowTone,
    rowCurrent,
    selection,
    selectLabel,
    selectable,
    unselectableReason,
  } = table
  const href = rowHref?.(item)
  const state = href ? rowState?.(item) : undefined
  const clickable = Boolean(href) || Boolean(onRowClick)
  const muted = rowTone?.(item) === DATA_ROW_TONES.MUTED
  const current = rowCurrent?.(item) ?? false
  const picked = selection?.isSelected(rowKey) ?? false
  const locked = selectable ? !selectable(item) : false
  const stacked = columns.filter((column) => column.stacked)

  return (
    <tr
      data-row-menu=""
      data-appear=""
      data-selected={picked || undefined}
      onClickCapture={
        selection && picking ? pickRowOnClick(selection, rowKey, locked) : undefined
      }
      className={cn(
        'group/row relative border-t align-middle transition-hover',
        (clickable || picking) && DATA_TABLE_ROW_HOVER_CLASS,
        picking && 'cursor-pointer',
        (picked || current) && DATA_TABLE_ROW_PICKED_CLASS,
        muted && '[&>td]:text-muted-foreground/70',
      )}
    >
      {selection && (
        <DataTableSelectCell
          item={item}
          rowKey={rowKey}
          picked={picked}
          locked={locked}
          selection={selection}
          selectLabel={selectLabel}
          unselectableReason={unselectableReason}
        />
      )}
      {columns.map((column) => (
        <DataTableCell
          key={column.id}
          column={column}
          item={item}
          index={index}
          href={href}
          state={state}
          clickable={clickable}
          current={current}
          onRowClick={onRowClick}
          rowLabel={rowLabel}
          stacked={stacked}
        />
      ))}
    </tr>
  )
}

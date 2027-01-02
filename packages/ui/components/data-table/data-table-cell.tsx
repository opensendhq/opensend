import {
  DATA_CELL_KINDS,
  DATA_COLUMN_ALIGNS,
  DATA_TABLE_LEAD_CELL_CLASS,
  HIDE_BELOW,
  INTERACTIVE,
  KIND,
} from '#ui/constants/ui'
import type { DataTableCellProps } from '#ui/types/interfaces/ui'
import { isRaised } from '#ui/lib/data-table'
import { cn } from '#ui/lib/utils'
import { AnimatedNumber } from '#ui/components/animated-number'
import { DataTableStacked } from '#ui/components/data-table/data-table-stacked'
import { DataTableRowLink } from '#ui/components/data-table/data-table-row-link'

export function DataTableCell<T>({
  column,
  item,
  index,
  href,
  state,
  clickable,
  current,
  onRowClick,
  rowLabel,
  stacked,
}: DataTableCellProps<T>) {
  const kindName = column.kind ?? DATA_CELL_KINDS.TEXT
  const kind = KIND[kindName]
  const align = column.align ?? kind.align
  const content = column.cell(item, index)
  const isLink = kindName === DATA_CELL_KINDS.PRIMARY && clickable
  const raised = isRaised(kindName)

  return (
    <td
      data-floating-cell={kind.floating ? '' : undefined}
      className={cn(
        'px-4 py-3',
        kind.size,
        kind.cell,
        kindName === DATA_CELL_KINDS.PRIMARY && DATA_TABLE_LEAD_CELL_CLASS,
        raised && 'relative z-[1]',
        kind.floating,
        align === DATA_COLUMN_ALIGNS.END && 'text-right',
        column.width,
        column.hideBelow && HIDE_BELOW[column.hideBelow],
        column.className,
      )}
      onClick={INTERACTIVE.has(kindName) ? (event) => event.stopPropagation() : undefined}
    >
      <div className={cn(kind.inner, align === DATA_COLUMN_ALIGNS.END && 'justify-end')}>
        {isLink ? (
          <DataTableRowLink
            href={href}
            state={state}
            onClick={onRowClick ? () => onRowClick(item) : undefined}
            label={rowLabel?.(item)}
            current={current}
          >
            {content}
          </DataTableRowLink>
        ) : kindName === DATA_CELL_KINDS.NUMBER ? (
          <AnimatedNumber value={content} />
        ) : (
          content
        )}
      </div>
      {kindName === DATA_CELL_KINDS.PRIMARY && stacked?.length ? (
        <DataTableStacked columns={stacked} item={item} />
      ) : null}
    </td>
  )
}

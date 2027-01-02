import { DataTableEmptyState } from '#ui/components/data-table/data-table-empty-state'
import { DataTableHead } from '#ui/components/data-table/data-table-head'
import { DataTableBody } from '#ui/components/data-table/data-table-body'
import { SelectionBulkBar } from '#ui/components/selection-bulk-bar'
import { DATA_TABLE_ROW_LINK_SELECTOR } from '#ui/constants/focus'
import type { DataTableProps } from '#ui/types/interfaces/ui'
import { TABLE_STAMPED_CLASS } from '#ui/constants/tones'
import { useDataTable } from '#ui/hooks/use-data-table'
import { Pagination } from '#ui/components/pagination'
import { stepFocus } from '#ui/lib/focus-step'
import { m } from '@repo/messages/paraglide/messages'
import { cn } from '#ui/lib/utils'

export function DataTable<T>(props: DataTableProps<T>) {
  const {
    items,
    columns,
    loading,
    pagination,
    paginationNoun,
    minWidth,
    footer,
    className,
    fill,
    selection,
    bulkActions,
    bulkCountLabel,
    gridded = false,
  } = props
  const {
    scrollerRef,
    clipped,
    scrolls,
    dragging,
    failed,
    waiting,
    firstLoad,
    showingSlot,
    picking,
    ghostRows,
  } = useDataTable(props)
  const reached = scrolls && !props.rowHref && !props.onRowClick

  return (
    <div className={cn('flex flex-col gap-3', fill && 'min-h-0 flex-1')}>
      <div
        className={cn(
          '@container bg-card flex flex-col overflow-hidden border',
          gridded ? 'rounded-surface' : 'rounded-xl',
          fill && 'min-h-0 grow',
          className,
        )}
        {...(waiting
          ? { role: 'status', 'aria-label': loading?.label ?? 'Loading', 'aria-busy': true }
          : {})}
      >
        <div
          ref={scrollerRef}
          data-clipped={clipped || undefined}
          role={reached ? 'group' : undefined}
          aria-label={reached ? m['app.dataTable.scrolls']() : undefined}
          tabIndex={reached ? 0 : undefined}
          className={cn(
            'group/scroller style-scrollbar-x focus-visible:ring-ring outline-none focus-visible:ring-2 focus-visible:ring-inset',
            fill ? 'overflow-auto' : 'overflow-x-auto',
            fill && !showingSlot && 'min-h-0 flex-1',
            dragging && 'select-none',
          )}
        >
          <table
            className={cn(
              'w-full table-auto border-collapse',
              gridded && TABLE_STAMPED_CLASS,
              minWidth,
            )}
            onKeyDown={(event) => stepFocus(event, DATA_TABLE_ROW_LINK_SELECTOR)}
          >
            <DataTableHead columns={columns} selection={selection} fill={fill} gridded={gridded} />
            <DataTableBody
              table={props}
              waiting={waiting}
              picking={picking}
              ghostRows={ghostRows}
            />
          </table>
        </div>
        {showingSlot && (
          <div className="flex min-h-0 flex-1 flex-col">
            <DataTableEmptyState table={props} failed={failed} />
          </div>
        )}
        {footer && !firstLoad && !failed && Boolean(items?.length) && (
          <div className="border-t">{footer}</div>
        )}
      </div>

      {pagination && !failed && (
        <Pagination
          page={pagination.page}
          pageSize={pagination.pageSize}
          total={pagination.total}
          onPage={pagination.onPage}
          onPageSize={pagination.onPageSize}
          noun={paginationNoun}
          isLoading={firstLoad}
        />
      )}

      {selection && bulkActions && (
        <SelectionBulkBar selection={selection} actions={bulkActions} countLabel={bulkCountLabel} />
      )}
    </div>
  )
}

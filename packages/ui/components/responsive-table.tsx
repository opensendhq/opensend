import type { ResponsiveTableProps } from '#ui/types/interfaces/ui'
import { keyedRows } from '#ui/lib/keyed-rows'
import {
  STRIP_LABEL_CLASS,
  TABLE_CELL_CLASS,
  TABLE_FLUSH_EDGE_CLASS,
  TABLE_FLUSH_FRAME_CLASS,
  TABLE_FLUSH_INSET_CLASS,
  TABLE_FRAME_CLASS,
  TABLE_GROUP_CLASS,
  TABLE_HEAD_CELL_CLASS,
  TABLE_HEAD_ROW_CLASS,
  TABLE_LEAD_CELL_CLASS,
  TABLE_ROW_CLASS,
} from '#ui/constants/tones'
import { cn } from '#ui/lib/utils'
import { Fragment } from 'react'

export function ResponsiveTable({
  label,
  head,
  rows,
  cell,
  groups,
  stacked = true,
  flush = false,
}: ResponsiveTableProps) {
  const render = (value: string, column: number, index: number) =>
    cell ? cell(value, column, index) : value
  const entries = keyedRows(rows)
  const groupAt = (index: number) => groups?.find((group) => group.start === index)?.label ?? null
  const pad = cn(stacked ? 'px-4' : 'px-2 sm:px-4', flush && TABLE_FLUSH_EDGE_CLASS)
  const frame = flush ? TABLE_FLUSH_FRAME_CLASS : TABLE_FRAME_CLASS

  return (
    <>
      <div className={cn(frame, stacked && 'hidden md:block')}>
        <table
          className={cn(
            'w-full border-collapse text-left leading-relaxed',
            stacked ? 'text-[14px]' : 'table-fixed text-caption sm:text-[14px]',
          )}
        >
          <caption className="sr-only">{label}</caption>
          <thead>
            <tr className={TABLE_HEAD_ROW_CLASS}>
              {head.map((title, column) => (
                <th
                  key={title}
                  scope="col"
                  className={cn(
                    TABLE_HEAD_CELL_CLASS,
                    pad,
                    !stacked && 'max-sm:tracking-[0.06em]',
                    !stacked && column === 0 && (flush ? 'w-[30%] lg:w-1/4' : 'w-[30%]'),
                  )}
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {entries.map(({ key, row }, index) => (
              <Fragment key={key}>
                {groupAt(index) ? (
                  <tr className="border-t first:border-t-0">
                    <th
                      colSpan={head.length}
                      scope="colgroup"
                      className={cn(TABLE_GROUP_CLASS, flush && TABLE_FLUSH_EDGE_CLASS)}
                    >
                      {groupAt(index)}
                    </th>
                  </tr>
                ) : null}
                <tr className={TABLE_ROW_CLASS}>
                  {row.map((value, column) => (
                    <td
                      key={head[column] ?? column}
                      className={cn(TABLE_CELL_CLASS, pad, column === 0 && TABLE_LEAD_CELL_CLASS)}
                    >
                      {render(value, column, index)}
                    </td>
                  ))}
                </tr>
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {stacked ? (
        <div className={cn(frame, 'divide-y md:hidden')}>
          {entries.map(({ key, row }, index) => (
            <Fragment key={key}>
              {groupAt(index) ? (
                <p className={cn(TABLE_GROUP_CLASS, flush && TABLE_FLUSH_INSET_CLASS)}>
                  {groupAt(index)}
                </p>
              ) : null}
              <dl
                className={cn(
                  'space-y-2.5 py-3.5 text-[14px] leading-relaxed',
                  flush ? TABLE_FLUSH_INSET_CLASS : 'px-4',
                )}
              >
                {row.map((value, column) => (
                  <div key={head[column] ?? column}>
                    <dt className={cn(STRIP_LABEL_CLASS, 'text-muted-foreground text-[10px] leading-4')}>
                      {head[column]}
                    </dt>
                    <dd className={cn('min-w-0', column === 0 && TABLE_LEAD_CELL_CLASS)}>
                      {render(value, column, index)}
                    </dd>
                  </div>
                ))}
              </dl>
            </Fragment>
          ))}
        </div>
      ) : null}
    </>
  )
}

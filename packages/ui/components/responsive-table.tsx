import {
  DOT_GROUND_CLASS,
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
  TABLE_SCROLL_COLUMNS,
  TABLE_SCROLL_FRAME_CLASS,
  TABLE_SCROLL_WIDTH_CLASS,
  TABLE_WIDE_AREA_CLASS,
  TABLE_WIDE_LEAD_CLASS,
} from '#ui/constants/tones'
import type { ResponsiveTableProps } from '#ui/types/interfaces/ui'
import { ScrollFade } from '#ui/components/scroll-fade'
import { useScrollEdges } from '#ui/hooks/use-scroll-edges'
import { keyedRows } from '#ui/lib/keyed-rows'
import { cn } from '#ui/lib/utils'
import { Fragment } from 'react'

export function ResponsiveTable({
  label,
  head,
  rows,
  cell,
  headCell,
  groups,
  stacked = true,
  flush = false,
  wide = false,
}: ResponsiveTableProps) {
  const edges = useScrollEdges()
  const clipped = edges.left || edges.right
  const folds = stacked && !wide
  const fixed = !stacked && !wide
  const scrolls = fixed && head.length >= TABLE_SCROLL_COLUMNS
  const render = (value: string, column: number, index: number) =>
    cell ? cell(value, column, index) : value
  const titled = (title: string) => (headCell ? headCell(title) : title)
  const entries = keyedRows(rows)
  const groupAt = (index: number) => groups?.find((group) => group.start === index)?.label ?? null
  const pad = cn(
    fixed ? 'px-2 sm:px-4' : 'px-4',
    wide && 'px-3 first:pl-4 last:pr-4',
    flush && TABLE_FLUSH_EDGE_CLASS,
  )
  const frame = flush ? TABLE_FLUSH_FRAME_CLASS : TABLE_FRAME_CLASS
  const table = (
    <table
      className={cn(
        'w-full border-collapse text-left leading-relaxed',
        fixed ? 'text-caption table-fixed sm:text-[14px]' : 'text-[14px]',
        wide && 'whitespace-nowrap',
        scrolls && TABLE_SCROLL_WIDTH_CLASS,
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
                fixed && 'max-sm:tracking-[0.06em]',
                fixed && column === 0 && (flush ? 'w-[30%] lg:w-1/4' : 'w-[30%]'),
                wide && column === 0 && [TABLE_WIDE_LEAD_CLASS, DOT_GROUND_CLASS],
              )}
            >
              {titled(title)}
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
                  className={cn(
                    TABLE_CELL_CLASS,
                    pad,
                    column === 0 && TABLE_LEAD_CELL_CLASS,
                    column === 0 && wide && TABLE_WIDE_LEAD_CLASS,
                  )}
                >
                  {render(value, column, index)}
                </td>
              ))}
            </tr>
          </Fragment>
        ))}
      </tbody>
    </table>
  )

  return (
    <>
      <div
        ref={scrolls ? edges.ref : undefined}
        role={scrolls && clipped ? 'region' : undefined}
        aria-label={scrolls && clipped ? label : undefined}
        tabIndex={scrolls && clipped ? 0 : undefined}
        className={cn(
          frame,
          folds && 'hidden md:block',
          scrolls && TABLE_SCROLL_FRAME_CLASS,
        )}
      >
        {wide ? (
          <ScrollFade
            horizontal
            role="region"
            aria-label={label}
            tabIndex={0}
            className={TABLE_WIDE_AREA_CLASS}
          >
            {table}
          </ScrollFade>
        ) : (
          table
        )}
      </div>

      {folds ? (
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
                    <dt
                      className={cn(
                        STRIP_LABEL_CLASS,
                        'text-muted-foreground text-[11px] leading-4',
                      )}
                    >
                      {titled(head[column] ?? '')}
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

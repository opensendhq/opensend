import {
  ROOT_FONT_SIZE_FALLBACK_PX,
  VIRTUAL_GRID_OVERSCAN,
  VIRTUAL_GRID_SCROLLER,
} from '#ui/constants/ui'
import { Fragment, useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { VirtualGridProps } from '#ui/types/interfaces/ui'
import { Virtualizer } from 'virtua'

export function VirtualGrid<T>({
  items,
  itemKey,
  renderItem,
  columns,
  rowHeight,
  rowClassName,
  className,
}: VirtualGridProps<T>) {
  const host = useRef<HTMLDivElement | null>(null)
  const [scroller, setScroller] = useState<HTMLElement | null | undefined>(undefined)
  const [widthRem, setWidthRem] = useState(0)
  const [startMargin, setStartMargin] = useState(0)

  const attach = useCallback((node: HTMLDivElement | null) => {
    host.current = node
    setScroller(node?.closest<HTMLElement>(VIRTUAL_GRID_SCROLLER) ?? null)
  }, [])

  useLayoutEffect(() => {
    const node = host.current
    if (!node) return

    const measure = () => {
      const rootSize =
        Number.parseFloat(getComputedStyle(document.documentElement).fontSize) ||
        ROOT_FONT_SIZE_FALLBACK_PX
      setWidthRem(node.clientWidth / rootSize)
      if (!scroller) return
      const offset =
        node.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop
      setStartMargin(Math.max(0, Math.round(offset)))
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    if (scroller?.firstElementChild) observer.observe(scroller.firstElementChild)
    return () => observer.disconnect()
  }, [scroller])

  const perRow = columns.reduce(
    (count, column) => (widthRem >= column.minRem ? column.count : count),
    1,
  )

  const rows = useMemo(() => {
    const chunks: T[][] = []
    for (let index = 0; index < items.length; index += perRow) {
      chunks.push(items.slice(index, index + perRow))
    }
    return chunks
  }, [items, perRow])

  const scrollRef = useMemo(() => ({ current: scroller ?? null }), [scroller])
  const tracks = { gridTemplateColumns: `repeat(${perRow}, minmax(0, 1fr))` }

  const drawn = rows.map((row) => {
    const [first] = row
    if (first === undefined) return null
    return (
      <div key={itemKey(first)} className={rowClassName} style={tracks}>
        {row.map((item) => (
          <Fragment key={itemKey(item)}>{renderItem(item)}</Fragment>
        ))}
      </div>
    )
  })

  return (
    <div ref={attach} className={className}>
      {scroller === undefined ? null : scroller ? (
        <Virtualizer
          scrollRef={scrollRef}
          startMargin={startMargin}
          bufferSize={VIRTUAL_GRID_OVERSCAN * rowHeight}
          itemSize={rowHeight}
        >
          {drawn}
        </Virtualizer>
      ) : (
        drawn
      )}
    </div>
  )
}

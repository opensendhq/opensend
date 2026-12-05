import { useEffect, useRef, useState } from 'react'
import { rgb, seedOfColor } from '#ui/components/dither-kit/palette'
import { AnimatePresence, motion } from 'motion/react'
import { cn } from '#ui/lib/utils'
import {
  AREA_VARIANTS,
  READOUT_INSET,
  READOUT_TOP_MIN,
  ROW_PADDING,
  CELL,
  RANKED_BARS_DEFAULT_BAR_HEIGHT,
} from '#ui/constants/dither-kit'
import type { Hover, RankedBarsProps } from '#ui/types/types/dither-kit'
import { figureOf } from '#ui/lib/ranked-bars'
import { RankedBar } from '#ui/components/dither-kit/ranked-bars/ranked-bar'

export function RankedBars({
  rows,
  max,
  valueFormatter,
  barHeight = RANKED_BARS_DEFAULT_BAR_HEIGHT,
  variant = AREA_VARIANTS.GRADIENT,
  animate = true,
  className,
}: RankedBarsProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<Hover | null>(null)
  const [grown, setGrown] = useState(!animate)

  useEffect(() => {
    const raf = requestAnimationFrame(() => setGrown(true))
    return () => cancelAnimationFrame(raf)
  }, [])

  const cells = Math.max(1, Math.floor(barHeight / CELL))
  const barPx = cells * CELL
  const rowHeight = barPx + ROW_PADDING
  const ceiling = max ?? rows.reduce((largest, row) => Math.max(largest, row.value), 0)
  const hovered = hover ? rows[hover.index] : undefined
  const readoutLeft = hover
    ? Math.min(
        Math.max(hover.x, READOUT_INSET),
        Math.max(READOUT_INSET, hover.rootWidth - READOUT_INSET),
      )
    : 0
  const readoutTop = hover ? Math.max(READOUT_TOP_MIN, hover.index * rowHeight + rowHeight / 2) : 0

  return (
    <div
      ref={rootRef}
      className={cn(
        'relative grid grid-cols-[minmax(0,5rem)_minmax(0,1fr)_auto] gap-x-3',
        'sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)_auto]',
        className,
      )}
    >
      {rows.map((row, index) => (
        <RankedBar
          key={row.id}
          row={row}
          index={index}
          fraction={ceiling > 0 ? row.value / ceiling : 0}
          barPx={barPx}
          rowHeight={rowHeight}
          variant={row.variant ?? variant}
          grown={grown}
          animate={animate}
          active={hover?.index === index}
          dimmed={hover !== null && hover.index !== index}
          rootRef={rootRef}
          onHover={setHover}
          valueFormatter={valueFormatter}
        />
      ))}

      <AnimatePresence>
        {hover && hovered && (
          <motion.div
            key="ranked-bars-tooltip"
            initial={{
              opacity: 0,
              x: '-50%',
              y: '-115%',
              left: readoutLeft,
              top: readoutTop,
            }}
            animate={{
              opacity: 1,
              x: '-50%',
              y: '-115%',
              left: readoutLeft,
              top: readoutTop,
            }}
            exit={{ opacity: 0 }}
            transition={{ type: 'spring', stiffness: 520, damping: 38, mass: 0.6 }}
            className="bg-popover pointer-events-none absolute z-10 max-w-64 rounded-md border px-2 py-1 shadow-sm"
          >
            <div className="text-popover-foreground flex items-center gap-1.5 font-mono text-[11px] tabular-nums">
              <span
                className="size-2 shrink-0 rounded-[1px]"
                style={{ backgroundColor: rgb(seedOfColor(hovered.color).fill) }}
              />
              <span className="text-muted-foreground max-w-56 truncate">
                {hovered.tooltipLabel ?? hovered.label}
              </span>
              <span className="text-foreground ml-auto pl-2">
                {figureOf(hovered, valueFormatter)}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

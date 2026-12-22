import { rgb, seedOfColor } from '#ui/components/dither-kit/palette'
import { AnimatedNumber } from '#ui/components/animated-number'
import { Hint } from '#ui/components/hint'
import type { RankedBarProps } from '#ui/types/types/dither-kit'
import { figureOf } from '#ui/lib/ranked-bars'
import { useRankedBar } from '#ui/hooks/use-ranked-bar'
import { RankedBarFill } from '#ui/components/dither-kit/ranked-bars/ranked-bar/ranked-bar-fill'

export function RankedBar({
  row,
  index,
  fraction,
  barPx,
  rowHeight,
  variant,
  grown,
  animate,
  active,
  dimmed,
  rootRef,
  onHover,
  valueFormatter,
}: RankedBarProps) {
  const { ref, canvasRef, cols, width, radius } = useRankedBar({
    row,
    fraction,
    barPx,
    variant,
    active,
  })

  const label = row.tooltipLabel ?? row.label

  return (
    <>
      <Hint label={label}>
        <span
          className="text-muted-foreground flex items-center gap-1.5 truncate text-[11px]"
          style={{ height: rowHeight }}
        >
          {row.icon ? (
            <>
              <row.icon className="size-3.5 shrink-0" />
              <span className="min-w-0 truncate">{row.label}</span>
            </>
          ) : (
            row.label
          )}
        </span>
      </Hint>
      <div
        ref={ref}
        className="relative flex items-center"
        style={{ height: rowHeight }}
        onPointerMove={(e) => {
          const rect = rootRef.current?.getBoundingClientRect()
          onHover({
            index,
            x: rect ? e.clientX - rect.left : 0,
            rootWidth: rect?.width ?? 0,
          })
        }}
        onPointerLeave={() => onHover(null)}
      >
        {cols > 0 && (
          <RankedBarFill
            canvasRef={canvasRef}
            width={width}
            barPx={barPx}
            radius={radius}
            index={index}
            grown={grown}
            animate={animate}
            dimmed={dimmed}
            color={rgb(seedOfColor(row.color).fill)}
          />
        )}
      </div>
      <span
        className="text-foreground flex items-center justify-end text-[11px] tabular-nums"
        style={{ height: rowHeight }}
      >
        <AnimatedNumber value={figureOf(row, valueFormatter)} />
      </span>
    </>
  )
}

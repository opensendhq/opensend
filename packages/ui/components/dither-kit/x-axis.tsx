import { Fragment } from 'react'
import {
  CHAR_PX,
  TICK_EDGE_SHARE,
  TICK_GAP_PX,
  AXIS_DEFAULT_TICK_MARGIN,
  X_AXIS_DEFAULT_MAX_TICKS,
} from '#ui/constants/dither-kit'
import type { ChartXAxisProps } from '#ui/types/interfaces/dither-kit'
import { columnKey } from '#ui/lib/chart-context'
import { tickAnchor } from '#ui/lib/charts'
import { useChartPart } from '#ui/hooks/use-chart-part'

export function XAxis({
  dataKey,
  tickFormatter,
  renderTick,
  tickWidth,
  tickMargin = AXIS_DEFAULT_TICK_MARGIN,
  maxTicks = X_AXIS_DEFAULT_MAX_TICKS,
}: ChartXAxisProps) {
  const ctx = useChartPart('XAxis')
  if (!ctx.ready) return null

  const labels = ctx.data.map((row, i) => {
    const raw = dataKey ? row[dataKey] : i
    return tickFormatter ? tickFormatter(raw, i) : String(raw ?? '')
  })

  const labelWidth =
    tickWidth == null
      ? Math.max(1, labels.reduce((n, l) => Math.max(n, l.length), 0) * CHAR_PX)
      : Math.max(1, tickWidth)
  const required = labelWidth * (renderTick ? 1 : TICK_EDGE_SHARE) + TICK_GAP_PX
  const fits = Math.max(2, Math.floor(ctx.plot.width / required))
  const step = Math.max(1, Math.ceil(ctx.dataLength / Math.min(maxTicks, fits)))

  const last = ctx.dataLength - 1
  const lastStepped = last - (last % step)
  const crowded =
    lastStepped !== last && (ctx.xCenter(last) ?? 0) - (ctx.xCenter(lastStepped) ?? 0) < required

  const y = ctx.plot.height + tickMargin

  return (
    <g className="text-muted-foreground fill-current font-mono text-[10px]">
      {ctx.data.map((row, i) => {
        const stepped = i % step === 0 && !(crowded && i === lastStepped)
        if (!(stepped || i === last)) return null
        const raw = dataKey ? row[dataKey] : i
        const x = ctx.xCenter(i) ?? 0
        const key = columnKey('tick', i, dataKey ? raw : undefined)

        if (renderTick) {
          return (
            <Fragment key={key}>
              {renderTick({ value: raw, label: labels[i], index: i, row, x, y })}
            </Fragment>
          )
        }

        return (
          <text
            key={key}
            x={x}
            y={y}
            textAnchor={tickAnchor(x, ctx.plot.width, labels[i] ?? '')}
            dominantBaseline="hanging"
            fill="currentColor"
          >
            {labels[i]}
          </text>
        )
      })}
    </g>
  )
}

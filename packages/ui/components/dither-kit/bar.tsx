import { useEffect } from 'react'
import { SeriesContext } from '#ui/components/dither-kit/series-context'
import type { BarProps } from '#ui/types/types/dither-kit'
import { AREA_VARIANTS, CHART_TYPES, SERIES_KINDS, STROKE_VARIANTS } from '#ui/constants/dither-kit'
import { columnKey } from '#ui/lib/chart-context'
import { useChartPart } from '#ui/hooks/use-chart-part'

export function Bar({
  dataKey,
  variant = AREA_VARIANTS.GRADIENT,
  strokeVariant = STROKE_VARIANTS.SOLID,
  isClickable = false,
  children,
}: BarProps) {
  const ctx = useChartPart('Bar', CHART_TYPES.BAR)
  const { registerSeries, unregisterSeries } = ctx

  if (process.env.NODE_ENV !== 'production' && !ctx.config[dataKey]) {
    console.warn(
      `<Bar dataKey="${dataKey}" />: "${dataKey}" is not in the chart \`config\`. Add it so the series has a colour and label.`,
    )
  }

  useEffect(() => {
    registerSeries({ dataKey, kind: SERIES_KINDS.BAR, variant, strokeVariant })
    return () => unregisterSeries(dataKey)
  }, [dataKey, variant, strokeVariant, registerSeries, unregisterSeries])

  const band = ctx.bands[dataKey]
  if (!ctx.ready || !band) return null

  const seed = ctx.seedOf(dataKey)
  const dimmed = ctx.selectedDataKey !== null && ctx.selectedDataKey !== dataKey
  const si = ctx.configKeys.indexOf(dataKey)
  const n = ctx.configKeys.length
  const onClick = () => ctx.selectDataKey(ctx.selectedDataKey === dataKey ? null : dataKey)

  return (
    <>
      {isClickable &&
        band.map((b, i) => {
          const slot = ctx.barSlot(i, si, n)
          const top = ctx.y(b[1])
          const base = ctx.y(b[0])
          return (
            <rect
              key={columnKey(dataKey, i)}
              x={slot.x}
              y={Math.min(top, base)}
              width={slot.width}
              height={Math.abs(base - top)}
              fill="transparent"
              style={{ cursor: 'pointer' }}
              onClick={onClick}
            />
          )
        })}
      <SeriesContext value={{ dataKey, seed, dimmed }}>{children}</SeriesContext>
    </>
  )
}

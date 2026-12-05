import { useEffect } from 'react'
import { SeriesContext } from '#ui/components/dither-kit/series-context'
import type { CartesianSeriesProps } from '#ui/types/interfaces/dither-kit'
import { AREA_VARIANTS, CHART_TYPES, STROKE_VARIANTS } from '#ui/constants/dither-kit'
import { useChartPart } from '#ui/hooks/use-chart-part'

export function CartesianSeries({
  part,
  kind,
  dataKey,
  variant = AREA_VARIANTS.GRADIENT,
  strokeVariant = STROKE_VARIANTS.SOLID,
  isClickable = false,
  children,
}: CartesianSeriesProps) {
  const ctx = useChartPart(part, CHART_TYPES.AREA)
  const { registerSeries, unregisterSeries } = ctx

  if (process.env.NODE_ENV !== 'production' && !ctx.config[dataKey]) {
    console.warn(
      `<${part} dataKey="${dataKey}" />: "${dataKey}" is not in the chart \`config\`. Add it so the series has a colour and label.`,
    )
  }

  useEffect(() => {
    registerSeries({ dataKey, kind, variant, strokeVariant })
    return () => unregisterSeries(dataKey)
  }, [dataKey, kind, variant, strokeVariant, registerSeries, unregisterSeries])

  const band = ctx.bands[dataKey]
  if (!ctx.ready || !band) return null

  const seed = ctx.seedOf(dataKey)
  const emphasis = ctx.selectedDataKey ?? ctx.focusDataKey
  const dimmed = emphasis !== null && emphasis !== dataKey
  const onClick = isClickable
    ? () => ctx.selectDataKey(ctx.selectedDataKey === dataKey ? null : dataKey)
    : undefined

  let hitPath: string | null = null
  if (isClickable) {
    const parts: string[] = []
    band.forEach((b, i) => {
      parts.push(`${i === 0 ? 'M' : 'L'}${ctx.xCenter(i)},${ctx.y(b[1])}`)
    })
    for (let i = band.length - 1; i >= 0; i -= 1) {
      parts.push(`L${ctx.xCenter(i)},${ctx.y(band[i][0])}`)
    }
    hitPath = `${parts.join(' ')} Z`
  }

  return (
    <>
      {hitPath && (
        <path d={hitPath} fill="transparent" style={{ cursor: 'pointer' }} onClick={onClick} />
      )}
      <SeriesContext value={{ dataKey, seed, dimmed }}>{children}</SeriesContext>
    </>
  )
}

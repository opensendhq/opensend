import { CartesianRoot } from '#ui/components/dither-kit/cartesian-root'
import { BarCanvas } from '#ui/components/dither-kit/bar-canvas'
import { ChartSurfaceContext } from '#ui/components/dither-kit/chart-surface-context'
import { PlainCanvas } from '#ui/components/dither-kit/plain-canvas'
import { CHART_SURFACES } from '#ui/constants/chart-surface'
import type { CartesianRow, CartesianChartProps } from '#ui/types/types/dither-kit'
import { CHART_TYPES } from '#ui/constants/dither-kit'
import { use } from 'react'

export function BarChart<TData extends CartesianRow>(props: CartesianChartProps<TData>) {
  const surface = use(ChartSurfaceContext)

  return (
    <CartesianRoot
      chartType={CHART_TYPES.BAR}
      Canvas={surface === CHART_SURFACES.PLAIN ? PlainCanvas : BarCanvas}
      {...props}
    />
  )
}

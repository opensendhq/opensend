import { CartesianRoot } from '#ui/components/dither-kit/cartesian-root'
import { CartesianCanvas } from '#ui/components/dither-kit/cartesian-canvas'
import { ChartSurfaceContext } from '#ui/components/dither-kit/chart-surface-context'
import { PlainCanvas } from '#ui/components/dither-kit/plain-canvas'
import { CHART_SURFACES } from '#ui/constants/chart-surface'
import type { CartesianRow, CartesianChartProps } from '#ui/types/types/dither-kit'
import { CHART_TYPES } from '#ui/constants/dither-kit'
import { use } from 'react'

export function AreaChart<TData extends CartesianRow>(props: CartesianChartProps<TData>) {
  const surface = use(ChartSurfaceContext)

  return (
    <CartesianRoot
      chartType={CHART_TYPES.AREA}
      Canvas={surface === CHART_SURFACES.PLAIN ? PlainCanvas : CartesianCanvas}
      {...props}
    />
  )
}

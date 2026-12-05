import { CHART_SURFACES } from '#ui/constants/chart-surface'
import type { ChartSurface } from '#ui/types/types/chart-surface'
import { createContext } from 'react'

const ChartSurfaceContext = createContext<ChartSurface>(CHART_SURFACES.DITHER)

export { ChartSurfaceContext }

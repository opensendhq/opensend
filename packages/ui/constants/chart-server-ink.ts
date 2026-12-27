import { CHART_INK_SURFACES, FALLBACK_ACCENT } from '#ui/constants/lib'
import type { ChartInk } from '#ui/types/types/lib'
import { deriveChartInk } from '#ui/lib/chart-ink'

export const SERVER_INK: ChartInk = deriveChartInk(FALLBACK_ACCENT, CHART_INK_SURFACES.LIGHT)

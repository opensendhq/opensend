import { CommonChartContext } from '#ui/components/dither-kit/common-chart-context'
import { use } from 'react'

export function useCommonChart() {
  const ctx = use(CommonChartContext)
  if (!ctx) {
    throw new Error('<Legend /> / <Tooltip /> must be used within a chart root.')
  }
  return ctx
}

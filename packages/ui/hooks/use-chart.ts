import { ChartContext } from '#ui/components/dither-kit/chart-context'
import { use } from 'react'

export function useChart() {
  const ctx = use(ChartContext)
  if (!ctx) {
    throw new Error('Chart parts must be used within a chart root (e.g. <AreaChart />).')
  }
  return ctx
}

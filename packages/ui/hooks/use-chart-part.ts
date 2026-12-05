import type { ChartContextValue, ChartType } from '#ui/types/types/dither-kit'
import { ChartContext } from '#ui/components/dither-kit/chart-context'
import { ROOT_OF } from '#ui/constants/dither-kit'
import { use } from 'react'

export function useChartPart(part: string, kind?: ChartType | ChartType[]): ChartContextValue {
  const ctx = use(ChartContext)
  if (!ctx) {
    const where = kind ? ROOT_OF[Array.isArray(kind) ? kind[0] : kind] : 'a chart root'
    throw new Error(`<${part} /> must be used within ${where}.`)
  }
  if (kind) {
    const allowed = Array.isArray(kind) ? kind : [kind]
    if (!allowed.includes(ctx.chartType)) {
      throw new Error(
        `<${part} /> is not valid inside ${ROOT_OF[ctx.chartType]}. It belongs in ${allowed
          .map((k) => ROOT_OF[k])
          .join(' or ')}.`,
      )
    }
  }
  return ctx
}

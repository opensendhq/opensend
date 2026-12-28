import type { DesignSystemOption } from '@/types/interfaces/design-system'
import type { TimeFilterValues } from '@repo/ui/types/interfaces/analytics'

export const dashboardFilterOf = <Value extends string>(
  picked: string,
  values: readonly Value[],
): Value | undefined => values.find((value) => value === picked)

export const dashboardChoice = (value: string, label: string): DesignSystemOption => ({
  value,
  label,
  description: '',
})

export const dashboardWindowOf = (time: TimeFilterValues) => ({
  range: time.range,
  from: time.from || undefined,
  to: time.to || undefined,
})

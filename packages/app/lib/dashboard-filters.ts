import type { TimeFilterValues } from '@repo/ui/types/interfaces/analytics'

export const dashboardFilterOf = <Value extends string>(
  picked: string,
  values: readonly Value[],
): Value | undefined => values.find((value) => value === picked)

export const dashboardWindowOf = (time: TimeFilterValues) => ({
  range: time.range,
  from: time.from || undefined,
  to: time.to || undefined,
})

import { DASHBOARD_LIST_PARAMS, DASHBOARD_TIME_NAMES } from '@/constants/list-params'
import { useDashboardParams } from '@/hooks/use-dashboard-params'
import { listTimeChange, listTimeOf } from '@/lib/list-params'
import type { DashboardTimePair } from '@/types/types/list-params'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import { valuesOf } from '@repo/api/constants/sets'
import type { TimePreset } from '@repo/api/types/types/ranges'
import type { TimeFilterValues } from '@repo/ui/types/interfaces/analytics'

export function useDashboardTime(fallback: TimeFilterValues): DashboardTimePair {
  const { params, change } = useDashboardParams()
  const presets = valuesOf(TIME_RANGES).filter(
    (range): range is TimePreset => range !== TIME_RANGES.CUSTOM,
  )
  return [
    listTimeOf(params, DASHBOARD_TIME_NAMES, presets, fallback),
    (value) =>
      change({
        ...listTimeChange(value, fallback, DASHBOARD_TIME_NAMES),
        [DASHBOARD_LIST_PARAMS.PAGE]: '',
      }),
  ]
}

import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import { useDashboardParams } from '@/hooks/use-dashboard-params'
import { listChoiceOf } from '@/lib/list-params'
import type { DashboardFilterPair } from '@/types/types/list-params'

export function useDashboardFilter(
  name: string,
  fallback: string,
  allowed?: readonly string[],
): DashboardFilterPair {
  const { params, change } = useDashboardParams()
  return [
    listChoiceOf(params.get(name), allowed, fallback),
    (value) =>
      change({ [name]: value === fallback ? '' : value, [DASHBOARD_LIST_PARAMS.PAGE]: '' }),
  ]
}

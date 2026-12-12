import {
  ADMIN_PAGE_PARAMS,
  ADMIN_PERIOD_DEFAULT,
  ADMIN_SPAN_DEFAULT,
  ADMIN_TIME_KINDS,
} from '@/constants/admin-data'
import { useAdminParams } from '@/hooks/use-admin-params'
import { adminPeriodOf, adminSpanOf, adminTimeChange, adminTimeQuery } from '@/lib/admin-params'
import type { AdminTimeState } from '@/types/interfaces/admin-data'
import type { AdminTimeKind } from '@/types/types/admin-data'

export function useAdminTime(kind: AdminTimeKind): AdminTimeState {
  const { params, change } = useAdminParams()
  const period = kind === ADMIN_TIME_KINDS.PERIOD
  const fallback = period ? ADMIN_PERIOD_DEFAULT : ADMIN_SPAN_DEFAULT
  const value = period ? adminPeriodOf(params) : adminSpanOf(params)

  return {
    value,
    setValue: (next) =>
      change({ ...adminTimeChange(next, fallback), [ADMIN_PAGE_PARAMS.PAGE]: '' }),
    query: adminTimeQuery(value),
    chosen: value.range !== fallback.range,
  }
}

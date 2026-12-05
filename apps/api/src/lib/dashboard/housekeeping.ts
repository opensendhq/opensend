import {
  DASHBOARD_HOUSEKEEPING,
  DASHBOARD_HOUSEKEEPING_BATCH,
} from '#api/constants/dashboard-emails'
import type { DashboardStore } from '#api/types/interfaces/dashboard'

export const tidyOldRows = async (store: DashboardStore, now: number): Promise<number> => {
  let removed = 0
  for (const rule of DASHBOARD_HOUSEKEEPING) {
    removed += await store.removeBefore(
      rule.collection,
      now - rule.ageMs,
      DASHBOARD_HOUSEKEEPING_BATCH,
    )
  }
  return removed
}

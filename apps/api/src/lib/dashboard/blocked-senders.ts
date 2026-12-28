import { DASHBOARD_BLOCKED_MANY, DASHBOARD_BLOCKED_MAX } from '#api/constants/dashboard-inboxes'
import { invalidBecause } from '#api/lib/dashboard/errors'
import type { DashboardBlockChange } from '#api/types/interfaces/dashboard-inboxes'

export const blockedAfter = (
  held: readonly string[],
  { block = [], unblock = [] }: DashboardBlockChange,
): string[] => {
  const freed = new Set(unblock)
  const kept = [...new Set([...held.filter((entry) => !freed.has(entry)), ...block])]
  if (kept.length > DASHBOARD_BLOCKED_MAX && kept.length > held.length) {
    throw invalidBecause(DASHBOARD_BLOCKED_MANY)
  }
  return kept
}

import { DASHBOARD_HOLDERS_MAX } from '#api/constants/dashboard-trips'
import type { DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardHolder, DashboardHolders } from '#api/types/interfaces/dashboard-trips'

const seen = new WeakMap<DashboardStore, DashboardHolders>()

const holdersOf = (): DashboardHolders => {
  const held = new Map<string, DashboardHolder>()
  return {
    of: (mark) => held.get(mark) ?? null,
    note: (mark, holder) => {
      held.delete(mark)
      held.set(mark, holder)
      if (held.size <= DASHBOARD_HOLDERS_MAX) return
      const [oldest] = held.keys()
      if (oldest !== undefined) held.delete(oldest)
    },
  }
}

export const holdersIn = (store: DashboardStore): DashboardHolders => {
  const known = seen.get(store)
  if (known) return known
  const made = holdersOf()
  seen.set(store, made)
  return made
}

import type { DashboardRecentMap } from '#api/types/interfaces/dashboard-service-link'

export const recentMap = <Value>(most: number): DashboardRecentMap<Value> => {
  const held = new Map<string, Value>()
  return {
    get: (key) => held.get(key) ?? null,
    values: () => [...held.values()],
    set: (key, value) => {
      held.delete(key)
      held.set(key, value)
      const [oldest] = held.keys()
      if (oldest !== undefined && held.size > most) held.delete(oldest)
    },
  }
}

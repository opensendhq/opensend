import { DASHBOARD_ROWS_PER_READ } from '#api/constants/dashboard'
import type { DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardRows } from '#api/types/types/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

export const gatheredFrom = async <Name extends DashboardCollection, Kept>(
  store: DashboardStore,
  collection: Name,
  workspaceId: string,
  keptOf: (row: DashboardRows[Name]) => Kept[],
): Promise<Kept[]> => {
  const kept: Kept[] = []
  let after: string | null = null
  for (;;) {
    const rows: DashboardRows[Name][] = await store.walk(collection, {
      workspaceId,
      prefix: '',
      after,
      limit: DASHBOARD_ROWS_PER_READ,
    })
    kept.push(...rows.flatMap(keptOf))
    const last = rows.at(-1)
    if (!last || rows.length < DASHBOARD_ROWS_PER_READ) return kept
    after = last.id
  }
}

import { DASHBOARD_ROW_WRITE_TRIES } from '#api/constants/dashboard'
import { movedOnAt } from '#api/lib/dashboard/row-text'
import type {
  DashboardRow,
  DashboardRowChange,
  DashboardRowRevision,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardRows } from '#api/types/types/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const movedOn = <Row extends DashboardRow>(before: Row, after: Row): Row => ({
  ...after,
  updatedAt: movedOnAt(after.updatedAt, before.updatedAt),
})

export const changedRow = async <Name extends DashboardCollection>(
  store: DashboardStore,
  collection: Name,
  { known, read, change, held }: DashboardRowChange<DashboardRows[Name]>,
): Promise<DashboardRowRevision<DashboardRows[Name]> | null> => {
  for (let left = DASHBOARD_ROW_WRITE_TRIES; left > 0; left -= 1) {
    const before = left === DASHBOARD_ROW_WRITE_TRIES && known ? known : await read()
    if (!before) return null
    const kept = held?.(before) ?? {}
    const after = await store.replace(
      collection,
      movedOn(before, await change(before)),
      left > 1 ? { ...kept, updatedAt: before.updatedAt } : kept,
    )
    if (after) return { before, after }
  }
  return null
}

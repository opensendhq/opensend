import { DASHBOARD_LIMIT_IDS } from '#api/constants/dashboard'
import { DASHBOARD_FREE_PLAN } from '#api/constants/dashboard-defaults'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { DASHBOARD_STORAGE_FIELD } from '#api/constants/dashboard-storage'
import { planLimitsOf, workspaceNow, workspaceStored } from '#api/lib/dashboard/plan-usage'
import type { DashboardStore, DashboardWorkspaceRow } from '#api/types/interfaces/dashboard'
import type {
  DashboardStorageClaim,
  DashboardStorageEntry,
  DashboardStoredFileRow,
} from '#api/types/interfaces/dashboard-storage'

const storageLimitOf = (store: DashboardStore, row: DashboardWorkspaceRow): number | undefined =>
  row.plan.id === DASHBOARD_FREE_PLAN.id && store.growth.crowded()
    ? 0
    : planLimitsOf(row)[DASHBOARD_LIMIT_IDS.STORAGE]

export const storageRoomOf = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
): Promise<number> => {
  const row = await workspaceStored(store, now, workspaceId)
  if (!row) return 0
  const limit = storageLimitOf(store, row)
  if (limit === undefined) return Number.POSITIVE_INFINITY
  return Math.max(0, limit - Math.max(0, row.usage[DASHBOARD_LIMIT_IDS.STORAGE] ?? 0))
}

const counted = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  change: number,
): Promise<void> => {
  if (change === 0) return
  await store.adjust(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId, {
    at: now,
    add: { [DASHBOARD_STORAGE_FIELD]: change },
  })
}

const entryRowOf = (
  workspaceId: string,
  entry: DashboardStorageEntry,
  now: number,
): DashboardStoredFileRow => ({
  id: entry.id,
  workspaceId,
  createdAt: now,
  updatedAt: now,
  key: entry.key,
  size: entry.size,
})

export const storageKept = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  entry: DashboardStorageEntry,
): Promise<boolean> => {
  const made = await store.insert(
    DASHBOARD_COLLECTIONS.STORED_FILES,
    entryRowOf(workspaceId, entry, now),
  )
  if (made) await counted(store, now, workspaceId, entry.size)
  return made
}

export const storageTaken = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  entry: DashboardStorageEntry,
): Promise<DashboardStorageClaim> => {
  const row = await workspaceNow(store, now, workspaceId)
  if (!row) return { fits: false, fresh: false }
  const limit = storageLimitOf(store, row)
  if (limit === undefined) {
    return { fits: true, fresh: await storageKept(store, now, workspaceId, entry) }
  }
  const made = await store.insert(
    DASHBOARD_COLLECTIONS.STORED_FILES,
    entryRowOf(workspaceId, entry, now),
  )
  if (!made) return { fits: true, fresh: false }
  const claimed = await store.amend(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId, {
    at: now,
    add: { [DASHBOARD_STORAGE_FIELD]: entry.size },
    within: { [DASHBOARD_STORAGE_FIELD]: limit },
  })
  if (!claimed) await store.remove(DASHBOARD_COLLECTIONS.STORED_FILES, workspaceId, entry.id)
  return { fits: claimed !== null, fresh: claimed !== null }
}

export const storageKeptMany = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  entries: DashboardStorageEntry[],
): Promise<number> => {
  if (entries.length === 0) return 0
  const made = new Set(
    await store.insertMany(
      DASHBOARD_COLLECTIONS.STORED_FILES,
      entries.map((entry) => entryRowOf(workspaceId, entry, now)),
    ),
  )
  const bytes = entries
    .filter((entry) => made.has(entry.id))
    .reduce((sum, entry) => sum + entry.size, 0)
  await counted(store, now, workspaceId, bytes)
  return bytes
}

export const storageFreed = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  ids: string[],
): Promise<number> => {
  if (ids.length === 0) return 0
  const held = await store.getMany(DASHBOARD_COLLECTIONS.STORED_FILES, workspaceId, ids)
  if (held.length === 0) return 0
  const gone = new Set(
    await store.removeMany(
      DASHBOARD_COLLECTIONS.STORED_FILES,
      workspaceId,
      held.map((row) => row.id),
    ),
  )
  const bytes = held.filter((row) => gone.has(row.id)).reduce((sum, row) => sum + row.size, 0)
  await counted(store, now, workspaceId, -bytes)
  return bytes
}

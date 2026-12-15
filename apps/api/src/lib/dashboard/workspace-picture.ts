import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { DASHBOARD_WORKSPACE_PICTURE_ENTRY } from '#api/constants/dashboard-storage'
import { storageFreed, storageKept, storageRoomOf } from '#api/lib/dashboard/storage'
import type { DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardStorageEntry } from '#api/types/interfaces/dashboard-storage'

export const workspacePictureFits = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  size: number,
): Promise<boolean> => {
  const [held] = await store.getMany(DASHBOARD_COLLECTIONS.STORED_FILES, workspaceId, [
    DASHBOARD_WORKSPACE_PICTURE_ENTRY,
  ])
  return size <= (await storageRoomOf(store, now, workspaceId)) + (held?.size ?? 0)
}

export const workspacePictureCounted = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  kept: Omit<DashboardStorageEntry, 'id'> | null,
): Promise<void> => {
  await storageFreed(store, now, workspaceId, [DASHBOARD_WORKSPACE_PICTURE_ENTRY])
  if (kept) {
    await storageKept(store, now, workspaceId, { id: DASHBOARD_WORKSPACE_PICTURE_ENTRY, ...kept })
  }
}

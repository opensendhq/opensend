import { DASHBOARD_THREAD_RELEASE_BATCH } from '#api/constants/dashboard-inboxes'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { retried } from '#api/lib/dashboard/retried'
import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'

const batchReleased = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  memberIds: readonly string[],
): Promise<number> => {
  const held = await store.rows(DASHBOARD_COLLECTIONS.INBOX_THREADS, {
    workspaceId,
    among: { assigneeId: [...memberIds] },
    limit: DASHBOARD_THREAD_RELEASE_BATCH,
    offset: 0,
  })
  await store.adjustMany(
    DASHBOARD_COLLECTIONS.INBOX_THREADS,
    workspaceId,
    Object.fromEntries(held.map(({ id }) => [id, { at: now, set: { assigneeId: '' } }])),
  )
  return held.length
}

export const threadsReleased = (
  store: DashboardStore,
  ports: Pick<DashboardPorts, 'now' | 'sleep'>,
  workspaceId: string,
  memberIds: readonly string[],
): Promise<void> =>
  afterwards(undefined, 'threads_released', async () => {
    let released = DASHBOARD_THREAD_RELEASE_BATCH
    while (released === DASHBOARD_THREAD_RELEASE_BATCH) {
      released = await retried(ports, () =>
        batchReleased(store, ports.now(), workspaceId, memberIds),
      )
    }
  })

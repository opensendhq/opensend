import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { retried } from '#api/lib/dashboard/retried'
import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'

export const threadsReleased = (
  store: DashboardStore,
  ports: Pick<DashboardPorts, 'now' | 'sleep'>,
  workspaceId: string,
  memberIds: readonly string[],
): Promise<void> =>
  afterwards(undefined, 'threads_released', () =>
    retried(ports, () =>
      store.adjustWhere(
        DASHBOARD_COLLECTIONS.INBOX_THREADS,
        { workspaceId, among: { assigneeId: [...memberIds] } },
        { at: ports.now(), set: { assigneeId: '' } },
      ),
    ),
  )

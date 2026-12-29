import { DASHBOARD_PAUSED_REASON_FIELD } from '#api/constants/dashboard'
import {
  DASHBOARD_AUTOMATION_PAUSE_REASONS,
  DASHBOARD_RUN_WAIT_FIELD,
} from '#api/constants/dashboard-automations'
import {
  DASHBOARD_BROADCAST_PAUSE_REASONS,
  DASHBOARD_COLLECTIONS,
} from '#api/constants/dashboard-sets'
import { aiWaitKeyOf } from '#api/lib/dashboard/automation-values'
import type { DashboardStore } from '#api/types/interfaces/dashboard'

export const limitWaitsWoken = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
): Promise<void> => {
  const [broadcasts, automations] = await Promise.all([
    store.rows(DASHBOARD_COLLECTIONS.BROADCASTS, {
      workspaceId,
      filters: { [DASHBOARD_PAUSED_REASON_FIELD]: DASHBOARD_BROADCAST_PAUSE_REASONS.LIMIT },
      limit: Number.MAX_SAFE_INTEGER,
      offset: 0,
    }),
    store.rows(DASHBOARD_COLLECTIONS.AUTOMATIONS, {
      workspaceId,
      filters: { [DASHBOARD_PAUSED_REASON_FIELD]: DASHBOARD_AUTOMATION_PAUSE_REASONS.LIMIT },
      limit: Number.MAX_SAFE_INTEGER,
      offset: 0,
    }),
    store.adjustWhere(
      DASHBOARD_COLLECTIONS.AUTOMATION_RUNS,
      { workspaceId, filters: { [DASHBOARD_RUN_WAIT_FIELD]: aiWaitKeyOf(workspaceId) } },
      { at: now, set: { [DASHBOARD_RUN_WAIT_FIELD]: null, dueAt: now } },
    ),
  ])
  for (const { id, dueAt } of broadcasts) {
    await store.amend(DASHBOARD_COLLECTIONS.BROADCASTS, workspaceId, id, {
      at: now,
      when: { dueAt },
      set: { dueAt: now },
    })
  }
  for (const { id } of automations) {
    await store.amend(DASHBOARD_COLLECTIONS.AUTOMATION_STATES, workspaceId, id, {
      at: now,
      set: { dueAt: now },
    })
  }
}

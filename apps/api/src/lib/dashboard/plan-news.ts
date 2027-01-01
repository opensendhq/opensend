import { DASHBOARD_LOG_SCOPE, DASHBOARD_PLAN_NEWS_FIELD } from '#api/constants/dashboard'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { hasNews, isRoomier, teammatesRemoved } from '#api/lib/dashboard/billing'
import { billingNoticed } from '#api/lib/dashboard/billing-notices'
import { planEndOf, planEndTold } from '#api/lib/dashboard/extra-emails'
import { limitWaitsWoken } from '#api/lib/dashboard/limit-waits'
import { retried } from '#api/lib/dashboard/retried'
import { createLog } from '#api/lib/log'
import type {
  DashboardPlanNews,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardBillingOutcome } from '#api/types/interfaces/dashboard-notices'

const log = createLog(DASHBOARD_LOG_SCOPE)

const overAt = ({ before, plan, change }: DashboardPlanNews): number | null =>
  change.ended ? (change.endedAt ?? before.paidUntil ?? null) : planEndOf(plan)

const newsFollowed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  outcome: DashboardBillingOutcome,
): Promise<void> => {
  const { workspace, at, before, plan, change } = outcome
  const { id } = workspace
  const isOver = change.ended === true && !change.active
  await retried(ports, async () => {
    await Promise.all([
      isOver ? teammatesRemoved(store, id) : undefined,
      planEndTold(store, at, id, overAt(outcome)),
    ])
  })
  await billingNoticed(store, ports, outcome)
  if (isRoomier(before, plan)) {
    await retried(ports, () => limitWaitsWoken(store, ports.now(), id))
  }
}

export const planNewsTold = async (
  store: DashboardStore,
  ports: DashboardPorts,
  outcome: DashboardBillingOutcome,
): Promise<void> => {
  const { id } = outcome.workspace
  try {
    await newsFollowed(store, ports, outcome)
    if (!hasNews(outcome)) return
    await retried(ports, () =>
      store.amend(DASHBOARD_COLLECTIONS.WORKSPACES, id, id, {
        at: ports.now(),
        when: { [DASHBOARD_PLAN_NEWS_FIELD]: outcome.at },
        set: { planNews: null },
      }),
    )
  } catch (error) {
    log.error('billing_notice_failed', { workspaceId: id, error })
    throw error
  }
}

export const planNewsLeft = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
): Promise<void> => {
  const workspace = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  if (!workspace?.planNews) return
  await planNewsTold(store, ports, { ...workspace.planNews, workspace }).catch(() => undefined)
}

import { DASHBOARD_LIMIT_IDS, DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_NOTICE_DAY_MS,
  DASHBOARD_NOTICE_LIMITS,
  DASHBOARD_NOTICE_NEAR_SHARE,
  DASHBOARD_NOTICE_ROOMIER,
  DASHBOARD_NOTICE_SLOTS,
  DASHBOARD_NOTICE_TABS,
} from '#api/constants/dashboard-notices'
import { DASHBOARD_PLAN_ORDER, DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import {
  noticeCount,
  noticed,
  noticeLink,
  noticeManagers,
  noticeTeamOf,
} from '#api/lib/dashboard/notices'
import { planLimitsOf, planNameOf, withServerLimits } from '#api/lib/dashboard/plan-usage'
import { createLog } from '#api/lib/log'
import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardLimitCrossing } from '#api/types/interfaces/dashboard-notices'
import type { DashboardLimitId } from '#api/types/types/dashboard'

const log = createLog(DASHBOARD_LOG_SCOPE)

const roomierPlanFor = (limitId: DashboardLimitId, limit: number): boolean =>
  DASHBOARD_PLAN_ORDER.some((id) => {
    const offered = DASHBOARD_PLANS[id].limits[limitId]
    return offered === undefined || offered > limit
  })

const limitNotices = async (
  store: DashboardStore,
  ports: DashboardPorts,
  crossing: DashboardLimitCrossing,
): Promise<void> => {
  const rule = DASHBOARD_NOTICE_LIMITS[crossing.limitId]
  if (!rule || !ports.mail || !ports.appUrl) return
  const row = await store.get(
    DASHBOARD_COLLECTIONS.WORKSPACES,
    crossing.workspaceId,
    crossing.workspaceId,
  )
  if (!row) return
  const workspace = await withServerLimits(store, row)
  const limit = planLimitsOf(workspace)[crossing.limitId]
  if (limit === undefined || limit <= 0) return
  const { before, after } = crossing
  const reached = before < limit && after >= limit
  const near = rule.near ? Math.ceil(limit * DASHBOARD_NOTICE_NEAR_SHARE) : null
  const nearing = !reached && near !== null && before < near && after >= near
  if (!reached && !nearing) return
  const shown = noticeCount(limit)
  const next = reached || !rule.near ? rule.next : rule.near.next(shown)
  const roomier = ports.billing !== null && roomierPlanFor(crossing.limitId, limit)
  const more = roomier ? DASHBOARD_NOTICE_ROOMIER : ''
  const day = Math.floor(ports.now() / DASHBOARD_NOTICE_DAY_MS)
  await noticed(store, ports, {
    workspaceId: workspace.id,
    kind: reached || !rule.near ? rule.reached : rule.near.kind,
    mark: `${crossing.limitId}:${limit}:${day}`,
    to: noticeManagers(await noticeTeamOf(store, workspace.id)).map((member) => member.email),
    values: {
      [DASHBOARD_NOTICE_SLOTS.WORKSPACE]: workspace.name,
      [DASHBOARD_NOTICE_SLOTS.PLAN]: planNameOf(workspace),
      [DASHBOARD_NOTICE_SLOTS.USED]: noticeCount(after),
      [DASHBOARD_NOTICE_SLOTS.LIMIT]: shown,
      [DASHBOARD_NOTICE_SLOTS.NEXT]: `${next}${more}`,
      [DASHBOARD_NOTICE_SLOTS.LINK]: noticeLink(ports, workspace.id, DASHBOARD_NOTICE_TABS.USAGE),
    },
  })
}

export const limitCrossed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  crossing: DashboardLimitCrossing,
): Promise<void> => {
  try {
    await limitNotices(store, ports, crossing)
  } catch (error) {
    log.error('limit_notice_failed', {
      workspaceId: crossing.workspaceId,
      limitId: crossing.limitId,
      error,
    })
  }
}

export const contactsCounted = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  added: number,
): Promise<void> => {
  try {
    const row = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
    const after = Math.max(0, row?.usage[DASHBOARD_LIMIT_IDS.CONTACTS] ?? 0)
    await limitCrossed(store, ports, {
      workspaceId,
      limitId: DASHBOARD_LIMIT_IDS.CONTACTS,
      before: after - added,
      after,
    })
  } catch (error) {
    log.error('limit_notice_failed', { workspaceId, limitId: DASHBOARD_LIMIT_IDS.CONTACTS, error })
  }
}

import { APP_PATHS } from '#api/constants/app-paths'
import {
  DASHBOARD_LIMIT_IDS,
  DASHBOARD_LOG_SCOPE,
  DASHBOARD_WORKSPACE_PARAM,
} from '#api/constants/dashboard'
import { DASHBOARD_UNPAID_PLAN } from '#api/constants/dashboard-defaults'
import {
  DASHBOARD_BILLING_NOTICES,
  DASHBOARD_NOTICE_CANCEL_FREE,
  DASHBOARD_NOTICE_CANCEL_LOCKED,
  DASHBOARD_NOTICE_CENTS,
  DASHBOARD_NOTICE_CURRENCY,
  DASHBOARD_NOTICE_DATED,
  DASHBOARD_NOTICE_DATE_FORMAT,
  DASHBOARD_NOTICE_DATE_LOCALE,
  DASHBOARD_NOTICE_DAY_MS,
  DASHBOARD_NOTICE_ENDED_FREE,
  DASHBOARD_NOTICE_ENDED_LOCKED,
  DASHBOARD_NOTICE_HOLD_FREE,
  DASHBOARD_NOTICE_HOLD_LOCKED,
  DASHBOARD_NOTICE_ID_LENGTH,
  DASHBOARD_NOTICE_ID_PREFIX,
  DASHBOARD_NOTICE_KINDS,
  DASHBOARD_NOTICE_LEASE_MS,
  DASHBOARD_NOTICE_LETTERS,
  DASHBOARD_NOTICE_MARK_JOIN,
  DASHBOARD_NOTICE_MONEY_DIGITS,
  DASHBOARD_NOTICE_NEAR_SHARE,
  DASHBOARD_NOTICE_NUMBER_LOCALE,
  DASHBOARD_NOTICE_PAID_MORE,
  DASHBOARD_NOTICE_PERIODS,
  DASHBOARD_NOTICE_SLOTS,
  DASHBOARD_NOTICE_TAB_PARAM,
  DASHBOARD_NOTICE_TABS,
  DASHBOARD_NOTICE_TRIES,
  DASHBOARD_NOTICE_WHAT,
  DASHBOARD_NOTICES_PER_TICK,
  dashboardNoticeNearCharged,
  dashboardNoticeNearStops,
  dashboardNoticeReachedCharged,
  dashboardNoticeReachedStops,
  dashboardNoticeTeam,
} from '#api/constants/dashboard-notices'
import {
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_MEMBER_STATUSES,
} from '#api/constants/dashboard-sets'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import { createLog } from '#api/lib/log'
import type {
  DashboardMemberRow,
  DashboardPlanRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardBillingOutcome,
  DashboardNoticeDraft,
  DashboardNoticeRow,
  DashboardUsageCrossing,
} from '#api/types/interfaces/dashboard-notices'
import type {
  DashboardNoticeKind,
  DashboardNoticeTab,
} from '#api/types/types/dashboard-notices'

const log = createLog(DASHBOARD_LOG_SCOPE)

const dateOf = (at: number): string =>
  new Intl.DateTimeFormat(DASHBOARD_NOTICE_DATE_LOCALE, DASHBOARD_NOTICE_DATE_FORMAT).format(at)

const countOf = (value: number): string => value.toLocaleString(DASHBOARD_NOTICE_NUMBER_LOCALE)

const moneyOf = (cents: number): string =>
  `${DASHBOARD_NOTICE_CURRENCY}${(cents / DASHBOARD_NOTICE_CENTS).toFixed(DASHBOARD_NOTICE_MONEY_DIGITS)}`

const settingsLink = (ports: DashboardPorts, workspaceId: string, tab: DashboardNoticeTab): string =>
  `${ports.appUrl ?? ''}${APP_PATHS.DASHBOARD_SETTINGS}?${DASHBOARD_NOTICE_TAB_PARAM}=${tab}&${DASHBOARD_WORKSPACE_PARAM}=${workspaceId}`

const teamOf = async (store: DashboardStore, workspaceId: string): Promise<DashboardMemberRow[]> =>
  (
    await store.list(DASHBOARD_COLLECTIONS.MEMBERS, {
      workspaceId,
      filters: { status: DASHBOARD_MEMBER_STATUSES.ACTIVE },
      limit: Number.MAX_SAFE_INTEGER,
      offset: 0,
    })
  ).rows

const addressesOf = (addresses: (string | null | undefined)[]): string[] => [
  ...new Set(addresses.flatMap((address) => (address?.trim() ? [address.trim().toLowerCase()] : []))),
]

export const noticed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  draft: DashboardNoticeDraft,
): Promise<number> => {
  if (!ports.mail || !ports.appUrl) return 0
  const now = ports.now()
  let queued = 0
  for (const to of addressesOf(draft.to)) {
    const mark = await ports.hash(
      [draft.workspaceId, draft.kind, draft.mark, to].join(DASHBOARD_NOTICE_MARK_JOIN),
    )
    const row: DashboardNoticeRow = {
      id: `${DASHBOARD_NOTICE_ID_PREFIX}_${mark.slice(0, DASHBOARD_NOTICE_ID_LENGTH)}`,
      workspaceId: draft.workspaceId,
      createdAt: now,
      updatedAt: now,
      kind: draft.kind,
      to,
      values: draft.values,
      dueAt: now,
      tries: 0,
    }
    if (await store.insert(DASHBOARD_COLLECTIONS.NOTICES, row)) queued += 1
  }
  return queued
}

const stateOf = (kind: DashboardNoticeKind, locked: boolean): string => {
  if (kind === DASHBOARD_NOTICE_KINDS.PLAN_CANCELLED) {
    return locked ? DASHBOARD_NOTICE_CANCEL_LOCKED : DASHBOARD_NOTICE_CANCEL_FREE
  }
  if (kind === DASHBOARD_NOTICE_KINDS.PAYMENT_FAILED) {
    return locked ? DASHBOARD_NOTICE_HOLD_LOCKED : DASHBOARD_NOTICE_HOLD_FREE
  }
  return locked ? DASHBOARD_NOTICE_ENDED_LOCKED : DASHBOARD_NOTICE_ENDED_FREE
}

const markOf = (plan: DashboardPlanRow, day: number): string =>
  [plan.id, plan.interval ?? '', plan.paidUntil ?? '', plan.cancelsAt ?? '', day].join(':')

const billingNotices = async (
  store: DashboardStore,
  ports: DashboardPorts,
  outcome: DashboardBillingOutcome,
  opened: boolean,
): Promise<void> => {
  const kind = opened
    ? DASHBOARD_NOTICE_KINDS.WORKSPACE_READY
    : outcome.event
      ? DASHBOARD_BILLING_NOTICES[outcome.event]
      : null
  if (!kind || !ports.mail || !ports.appUrl) return
  const { workspace, plan } = outcome
  const until = plan.cancelsAt ?? plan.paidUntil ?? null
  if (DASHBOARD_NOTICE_DATED.includes(kind) && until === null) return
  const day = Math.floor(ports.now() / DASHBOARD_NOTICE_DAY_MS)
  const owner = (await teamOf(store, workspace.id)).find(
    (member) => member.role === DASHBOARD_MEMBER_ROLES.OWNER,
  )
  await noticed(store, ports, {
    workspaceId: workspace.id,
    kind,
    mark: markOf(plan, day),
    to: [owner?.email, workspace.billingEmail],
    values: {
      [DASHBOARD_NOTICE_SLOTS.WORKSPACE]: workspace.name,
      [DASHBOARD_NOTICE_SLOTS.PLAN]: outcome.about,
      [DASHBOARD_NOTICE_SLOTS.PERIOD]:
        DASHBOARD_NOTICE_PERIODS[plan.interval ?? DASHBOARD_BILLING_INTERVALS.MONTH],
      [DASHBOARD_NOTICE_SLOTS.DATE]: until === null ? '' : dateOf(until),
      [DASHBOARD_NOTICE_SLOTS.STATE]: stateOf(kind, outcome.falls === DASHBOARD_UNPAID_PLAN.id),
      [DASHBOARD_NOTICE_SLOTS.TEAM]: dashboardNoticeTeam(outcome.removed.length),
      [DASHBOARD_NOTICE_SLOTS.LINK]: opened
        ? `${ports.appUrl}${APP_PATHS.DASHBOARD}?${DASHBOARD_WORKSPACE_PARAM}=${workspace.id}`
        : settingsLink(ports, workspace.id, DASHBOARD_NOTICE_TABS.BILLING),
    },
  })
  if (kind !== DASHBOARD_NOTICE_KINDS.PLAN_ENDED) return
  for (const member of outcome.removed) {
    await noticed(store, ports, {
      workspaceId: workspace.id,
      kind: DASHBOARD_NOTICE_KINDS.ACCESS_ENDED,
      mark: String(day),
      to: [member.email],
      values: {
        [DASHBOARD_NOTICE_SLOTS.WORKSPACE]: workspace.name,
        [DASHBOARD_NOTICE_SLOTS.OWNER]: owner?.name ?? workspace.name,
      },
    })
  }
}

export const billingNoticed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  outcome: DashboardBillingOutcome,
  opened: boolean,
): Promise<void> => {
  try {
    await billingNotices(store, ports, outcome, opened)
  } catch (error) {
    log.error('billing_notice_failed', { workspaceId: outcome.workspace.id, error })
  }
}

const usageNotices = async (
  store: DashboardStore,
  ports: DashboardPorts,
  crossing: DashboardUsageCrossing,
): Promise<void> => {
  const { workspace, limitId, limit, before, after, stops } = crossing
  const what = DASHBOARD_NOTICE_WHAT[limitId]
  if (!what || limit === undefined || limit <= 0 || !ports.mail || !ports.appUrl) return
  if (stops && limitId === DASHBOARD_LIMIT_IDS.RECEIVED) return
  if (!stops && crossing.rate === null) return
  const near = Math.ceil(limit * DASHBOARD_NOTICE_NEAR_SHARE)
  const reached = before < limit && after >= limit
  if (!reached && !(before < near && after >= near)) return
  const date = dateOf(workspace.plan.renewsAt)
  const rate = crossing.rate === null ? '' : moneyOf(crossing.rate)
  const more = stops && ports.billing ? DASHBOARD_NOTICE_PAID_MORE : ''
  const whenNear = stops
    ? `${dashboardNoticeNearStops(countOf(limit), date)}${more}`
    : dashboardNoticeNearCharged(countOf(limit), rate, date)
  const whenReached = stops
    ? `${dashboardNoticeReachedStops(date)}${more}`
    : dashboardNoticeReachedCharged(rate, date)
  const told = (await teamOf(store, workspace.id)).filter(
    (member) =>
      member.role === DASHBOARD_MEMBER_ROLES.OWNER || member.role === DASHBOARD_MEMBER_ROLES.ADMIN,
  )
  await noticed(store, ports, {
    workspaceId: workspace.id,
    kind: reached ? DASHBOARD_NOTICE_KINDS.USAGE_REACHED : DASHBOARD_NOTICE_KINDS.USAGE_NEAR,
    mark: `${limitId}:${workspace.plan.renewsAt}`,
    to: told.map((member) => member.email),
    values: {
      [DASHBOARD_NOTICE_SLOTS.WORKSPACE]: workspace.name,
      [DASHBOARD_NOTICE_SLOTS.PLAN]: crossing.plan,
      [DASHBOARD_NOTICE_SLOTS.WHAT]: what,
      [DASHBOARD_NOTICE_SLOTS.USED]: countOf(after),
      [DASHBOARD_NOTICE_SLOTS.LIMIT]: countOf(limit),
      [DASHBOARD_NOTICE_SLOTS.NEXT]: reached ? whenReached : whenNear,
      [DASHBOARD_NOTICE_SLOTS.LINK]: settingsLink(ports, workspace.id, DASHBOARD_NOTICE_TABS.USAGE),
    },
  })
}

export const usageNoticed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  crossing: DashboardUsageCrossing,
): Promise<void> => {
  try {
    await usageNotices(store, ports, crossing)
  } catch (error) {
    log.error('usage_notice_failed', { workspaceId: crossing.workspace.id, error })
  }
}

const mailed = async (ports: DashboardPorts, row: DashboardNoticeRow): Promise<boolean> => {
  const letter = DASHBOARD_NOTICE_LETTERS[row.kind]
  if (!letter || !ports.mail) return true
  try {
    const sent = await ports.mail({
      to: row.to,
      ...(await systemLetterBody(letter, systemBrandOf(ports), row.values)),
    })
    return sent.accepted
  } catch (error) {
    log.error('notice_failed', { kind: row.kind, error })
    return false
  }
}

export const sendDueNotices = async (store: DashboardStore, ports: DashboardPorts): Promise<number> => {
  if (!ports.mail) return 0
  const now = ports.now()
  const due = await store.claimDue(
    DASHBOARD_COLLECTIONS.NOTICES,
    now,
    now + DASHBOARD_NOTICE_LEASE_MS,
    DASHBOARD_NOTICES_PER_TICK,
  )
  let sent = 0
  for (const row of due) {
    const done = await mailed(ports, row)
    const tries = row.tries + 1
    const over = done || tries >= DASHBOARD_NOTICE_TRIES
    if (!done && over) log.warn('notice_given_up', { kind: row.kind, workspaceId: row.workspaceId })
    await store.put(DASHBOARD_COLLECTIONS.NOTICES, {
      ...row,
      updatedAt: now,
      tries,
      dueAt: over ? null : now + DASHBOARD_NOTICE_LEASE_MS,
    })
    if (done) sent += 1
  }
  return sent
}

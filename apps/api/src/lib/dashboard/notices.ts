import { APP_PATHS } from '#api/constants/app-paths'
import { DASHBOARD_LOG_SCOPE, DASHBOARD_WORKSPACE_PARAM } from '#api/constants/dashboard'
import { DASHBOARD_UNPAID_PLAN } from '#api/constants/dashboard-defaults'
import {
  DASHBOARD_BILLING_NOTICES,
  DASHBOARD_NOTICE_CANCEL_FREE,
  DASHBOARD_NOTICE_CANCEL_LOCKED,
  DASHBOARD_NOTICE_DATED,
  DASHBOARD_NOTICE_DATE_FORMAT,
  DASHBOARD_NOTICE_DATE_LOCALE,
  DASHBOARD_NOTICE_DAY_MS,
  DASHBOARD_NOTICE_ENDED_FREE,
  DASHBOARD_NOTICE_ENDED_LOCKED,
  DASHBOARD_NOTICE_ENDED_OWES,
  DASHBOARD_NOTICE_HOLD_FREE,
  DASHBOARD_NOTICE_HOLD_LOCKED,
  DASHBOARD_NOTICE_ID_LENGTH,
  DASHBOARD_NOTICE_ID_PREFIX,
  DASHBOARD_NOTICE_KINDS,
  DASHBOARD_NOTICE_LEASE_MS,
  DASHBOARD_NOTICE_LETTERS,
  DASHBOARD_NOTICE_LETTERS_MEMBER,
  DASHBOARD_NOTICE_MARK_JOIN,
  DASHBOARD_NOTICE_NUMBER_LOCALE,
  DASHBOARD_NOTICE_OWES_ENDED,
  DASHBOARD_NOTICE_OWES_PAID,
  DASHBOARD_NOTICE_PERIODS,
  DASHBOARD_NOTICE_RENEWAL_AHEAD_MS,
  DASHBOARD_NOTICE_RENEWS,
  DASHBOARD_NOTICE_LARGER_WAITS,
  DASHBOARD_NOTICE_NEW_LIMITS,
  DASHBOARD_NOTICE_PAYMENT_SOON,
  DASHBOARD_NOTICE_RENEWS_VALUE,
  DASHBOARD_NOTICE_SENDING_WAITS,
  DASHBOARD_NOTICE_SETTLED_ENDED,
  DASHBOARD_NOTICE_SETTLED_PAID,
  DASHBOARD_NOTICE_SLOTS,
  DASHBOARD_NOTICE_SWITCHED,
  DASHBOARD_NOTICE_TAB_PARAM,
  DASHBOARD_NOTICE_TABS,
  DASHBOARD_NOTICE_TICK_MS,
  DASHBOARD_NOTICE_TRIES,
  DASHBOARD_NOTICE_WHAT,
  DASHBOARD_NOTICES_PER_TICK,
  dashboardNoticeCosts,
  dashboardNoticeLargestPlan,
  dashboardNoticeLettersOf,
  dashboardNoticeMoney,
  dashboardNoticeMoves,
  dashboardNoticePaidUntil,
  dashboardNoticePays,
  dashboardNoticeNearCosts,
  dashboardNoticeNearStops,
  dashboardNoticeNextPlan,
  dashboardNoticePlanWaits,
  dashboardNoticeReachedCosts,
  dashboardNoticeReachedStops,
  dashboardNoticeTeam,
  dashboardNoticeTeamOf,
} from '#api/constants/dashboard-notices'
import { DASHBOARD_NOTICE_NEAR_SHARE } from '#api/constants/dashboard-notice-marks'
import {
  DASHBOARD_PLANS,
  DASHBOARD_SENDING_LIMITS,
  dashboardPlanAbove,
  dashboardPlanOffer,
  dashboardPlanPriceCents,
  dashboardPlanWaits,
} from '#api/constants/dashboard-plans'
import {
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_MEMBER_STATUSES,
} from '#api/constants/dashboard-sets'
import { PRODUCT_NAME } from '#api/constants/product-config'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import { handBack, takeTurns } from '#api/lib/dashboard/turns'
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
import type { DashboardLimitId } from '#api/types/types/dashboard'
import type {
  DashboardNoticeKind,
  DashboardNoticeTab,
} from '#api/types/types/dashboard-notices'

const log = createLog(DASHBOARD_LOG_SCOPE)

const dateOf = (at: number): string =>
  new Intl.DateTimeFormat(DASHBOARD_NOTICE_DATE_LOCALE, DASHBOARD_NOTICE_DATE_FORMAT).format(at)

export const noticeCount = (value: number): string =>
  value.toLocaleString(DASHBOARD_NOTICE_NUMBER_LOCALE)

export const noticeLink = (
  ports: DashboardPorts,
  workspaceId: string,
  tab: DashboardNoticeTab,
): string =>
  `${ports.appUrl ?? ''}${APP_PATHS.DASHBOARD_SETTINGS}?${DASHBOARD_NOTICE_TAB_PARAM}=${tab}&${DASHBOARD_WORKSPACE_PARAM}=${workspaceId}`

export const noticeRoomier = (
  ports: DashboardPorts,
  row: DashboardPlanRow,
  limitId: DashboardLimitId,
  what: string,
): string => {
  const plan = dashboardPlanOffer(row.id)
  if (!ports.billing || !plan) return ''
  const held = row.held ? dashboardPlanOffer(row.held) : null
  if (held) return dashboardNoticePlanWaits(held.name)
  if (dashboardPlanWaits(row) && DASHBOARD_SENDING_LIMITS.includes(limitId)) {
    return DASHBOARD_NOTICE_SENDING_WAITS
  }
  const next = dashboardPlanAbove(plan.id, limitId)
  if (!next) return dashboardNoticeLargestPlan(plan.name)
  if (row.owes) return DASHBOARD_NOTICE_LARGER_WAITS
  const limit = next.limits[limitId]
  return dashboardNoticeNextPlan(next.name, limit === undefined ? null : noticeCount(limit), what)
}

export const noticeTeamOf = (
  store: DashboardStore,
  workspaceId: string,
): Promise<DashboardMemberRow[]> =>
  store.rows(DASHBOARD_COLLECTIONS.MEMBERS, {
    workspaceId,
    filters: { status: DASHBOARD_MEMBER_STATUSES.ACTIVE },
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })

export const noticeManagers = (team: DashboardMemberRow[]): DashboardMemberRow[] =>
  team.filter(
    (member) =>
      member.role === DASHBOARD_MEMBER_ROLES.OWNER || member.role === DASHBOARD_MEMBER_ROLES.ADMIN,
  )

const addressOf = (address: string): string => address.trim().toLowerCase()

const addressesOf = (addresses: (string | null | undefined)[]): string[] => [
  ...new Set(addresses.flatMap((address) => (address?.trim() ? [addressOf(address)] : []))),
]

const noticeIdOf = async (
  ports: DashboardPorts,
  workspaceId: string,
  kind: DashboardNoticeKind,
  mark: string,
  to: string,
): Promise<string> => {
  const hashed = await ports.hash([workspaceId, kind, mark, to].join(DASHBOARD_NOTICE_MARK_JOIN))
  return `${DASHBOARD_NOTICE_ID_PREFIX}_${hashed.slice(0, DASHBOARD_NOTICE_ID_LENGTH)}`
}

const switchesOf = async (
  store: DashboardStore,
  { workspaceId, kind }: DashboardNoticeDraft,
): Promise<Map<string, boolean> | null> => {
  const switched = DASHBOARD_NOTICE_SWITCHED[kind]
  if (!switched) return null
  const team = await noticeTeamOf(store, workspaceId)
  return new Map(
    team.map(({ email, notices }) => [addressOf(email), notices?.[switched] !== false]),
  )
}

const lettersNoteOf = (isMember: boolean, { values }: DashboardNoticeDraft): string =>
  isMember
    ? DASHBOARD_NOTICE_LETTERS_MEMBER
    : dashboardNoticeLettersOf(values[DASHBOARD_NOTICE_SLOTS.WORKSPACE] ?? PRODUCT_NAME)

export const noticed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  draft: DashboardNoticeDraft,
): Promise<number> => {
  if (!ports.mail || !ports.appUrl) return 0
  const now = ports.now()
  const switches = await switchesOf(store, draft)
  let queued = 0
  for (const to of addressesOf(draft.to)) {
    if (switches?.get(to) === false) continue
    const row: DashboardNoticeRow = {
      id: await noticeIdOf(ports, draft.workspaceId, draft.kind, draft.mark, to),
      workspaceId: draft.workspaceId,
      createdAt: now,
      updatedAt: now,
      kind: draft.kind,
      to,
      values: switches
        ? { ...draft.values, [DASHBOARD_NOTICE_SLOTS.LETTERS]: lettersNoteOf(switches.has(to), draft) }
        : draft.values,
      dueAt: now,
      tries: 0,
    }
    if (await store.insert(DASHBOARD_COLLECTIONS.NOTICES, row)) queued += 1
  }
  return queued
}

const turnOf = ({ id, next }: DashboardPlanRow): string => {
  if (!next) return DASHBOARD_NOTICE_RENEWS
  return next.planId === id
    ? dashboardNoticePays(next.interval)
    : dashboardNoticeMoves(DASHBOARD_PLANS[next.planId].name)
}

const changedOf = ({ workspace, plan }: DashboardBillingOutcome, now: number): string => {
  const { id, paidUntil } = plan
  const isPaid = typeof paidUntil === 'number' && paidUntil > now
  const paid = isPaid ? dashboardNoticePaidUntil(dateOf(paidUntil)) : DASHBOARD_NOTICE_PAYMENT_SOON
  return workspace.plan.id === id ? paid : `${paid} ${DASHBOARD_NOTICE_NEW_LIMITS}`
}

const stateOf = (
  kind: DashboardNoticeKind,
  outcome: DashboardBillingOutcome,
  now: number,
): string => {
  const { plan, falls } = outcome
  const locked = falls === DASHBOARD_UNPAID_PLAN.id
  if (kind === DASHBOARD_NOTICE_KINDS.PLAN_KEPT) return turnOf(plan)
  if (kind === DASHBOARD_NOTICE_KINDS.PLAN_CHANGED) return changedOf(outcome, now)
  if (kind === DASHBOARD_NOTICE_KINDS.EXTRA_UNPAID) {
    return plan.interval ? DASHBOARD_NOTICE_OWES_PAID : DASHBOARD_NOTICE_OWES_ENDED
  }
  if (kind === DASHBOARD_NOTICE_KINDS.EXTRA_PAID) {
    return plan.interval ? DASHBOARD_NOTICE_SETTLED_PAID : DASHBOARD_NOTICE_SETTLED_ENDED
  }
  if (kind === DASHBOARD_NOTICE_KINDS.PLAN_CANCELLED) {
    return locked ? DASHBOARD_NOTICE_CANCEL_LOCKED : DASHBOARD_NOTICE_CANCEL_FREE
  }
  if (kind === DASHBOARD_NOTICE_KINDS.PAYMENT_FAILED) {
    return locked ? DASHBOARD_NOTICE_HOLD_LOCKED : DASHBOARD_NOTICE_HOLD_FREE
  }
  const ended = locked ? DASHBOARD_NOTICE_ENDED_LOCKED : DASHBOARD_NOTICE_ENDED_FREE
  return plan.owes ? `${ended} ${DASHBOARD_NOTICE_ENDED_OWES}` : ended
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
  const owner = (await noticeTeamOf(store, workspace.id)).find(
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
      [DASHBOARD_NOTICE_SLOTS.STATE]: stateOf(kind, outcome, ports.now()),
      [DASHBOARD_NOTICE_SLOTS.TEAM]: dashboardNoticeTeam(outcome.removed.length),
      [DASHBOARD_NOTICE_SLOTS.LINK]: opened
        ? `${ports.appUrl}${APP_PATHS.DASHBOARD}?${DASHBOARD_WORKSPACE_PARAM}=${workspace.id}`
        : noticeLink(ports, workspace.id, DASHBOARD_NOTICE_TABS.BILLING),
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

export const yearlyRenewalOf = (plan: DashboardPlanRow): number | null => {
  const offer = dashboardPlanOffer(plan.id)
  if (!offer || offer.yearlyPriceCents <= 0) return null
  if (plan.interval !== DASHBOARD_BILLING_INTERVALS.YEAR || plan.cancelsAt) return null
  return typeof plan.paidUntil === 'number' ? plan.paidUntil : null
}

const renewalReminded = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  plan: DashboardPlanRow,
): Promise<void> => {
  const renewsAt = yearlyRenewalOf(plan)
  if (renewsAt === null || !ports.mail || !ports.appUrl) return
  const dueAt = renewsAt - DASHBOARD_NOTICE_RENEWAL_AHEAD_MS
  if (dueAt <= ports.now()) return
  const reminder: DashboardNoticeRow = {
    id: await noticeIdOf(
      ports,
      workspaceId,
      DASHBOARD_NOTICE_KINDS.RENEWAL_AHEAD,
      String(renewsAt),
      '',
    ),
    workspaceId,
    createdAt: dueAt,
    updatedAt: ports.now(),
    kind: DASHBOARD_NOTICE_KINDS.RENEWAL_AHEAD,
    to: '',
    values: { [DASHBOARD_NOTICE_RENEWS_VALUE]: String(renewsAt) },
    dueAt,
    tries: 0,
  }
  await store.insert(DASHBOARD_COLLECTIONS.NOTICES, reminder)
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
  try {
    await renewalReminded(store, ports, outcome.workspace.id, outcome.plan)
  } catch (error) {
    log.error('renewal_notice_failed', { workspaceId: outcome.workspace.id, error })
  }
}

const renewalTold = async (
  store: DashboardStore,
  ports: DashboardPorts,
  reminder: DashboardNoticeRow,
): Promise<void> => {
  const renewsAt = Number(reminder.values[DASHBOARD_NOTICE_RENEWS_VALUE])
  const workspace = await store.get(
    DASHBOARD_COLLECTIONS.WORKSPACES,
    reminder.workspaceId,
    reminder.workspaceId,
  )
  if (!workspace || renewsAt <= ports.now() || yearlyRenewalOf(workspace.plan) !== renewsAt) return
  const { next } = workspace.plan
  const offer = dashboardPlanOffer(workspace.plan.id)
  if (!offer) return
  const paid = next ? DASHBOARD_PLANS[next.planId] : offer
  const interval = next?.interval ?? DASHBOARD_BILLING_INTERVALS.YEAR
  const owner = (await noticeTeamOf(store, workspace.id)).find(
    (member) => member.role === DASHBOARD_MEMBER_ROLES.OWNER,
  )
  await noticed(store, ports, {
    workspaceId: workspace.id,
    kind: DASHBOARD_NOTICE_KINDS.RENEWAL_AHEAD,
    mark: String(renewsAt),
    to: [owner?.email, workspace.billingEmail],
    values: {
      [DASHBOARD_NOTICE_SLOTS.WORKSPACE]: workspace.name,
      [DASHBOARD_NOTICE_SLOTS.PLAN]: offer.name,
      [DASHBOARD_NOTICE_SLOTS.STATE]: turnOf(workspace.plan),
      [DASHBOARD_NOTICE_SLOTS.DATE]: dateOf(renewsAt),
      [DASHBOARD_NOTICE_SLOTS.AMOUNT]: dashboardNoticeCosts(
        paid.name,
        interval,
        dashboardNoticeMoney(dashboardPlanPriceCents(paid, interval)),
      ),
      [DASHBOARD_NOTICE_SLOTS.LINK]: noticeLink(ports, workspace.id, DASHBOARD_NOTICE_TABS.BILLING),
    },
  })
}

const usageNextOf = (
  { workspace, rate, limit }: DashboardUsageCrossing,
  reached: boolean,
): string => {
  const date = dateOf(workspace.plan.renewsAt)
  const most = noticeCount(limit ?? 0)
  if (rate === null) {
    return reached ? dashboardNoticeReachedStops(date) : dashboardNoticeNearStops(most, date)
  }
  const price = dashboardNoticeMoney(rate)
  return reached
    ? dashboardNoticeReachedCosts(price, date)
    : dashboardNoticeNearCosts(most, price, date)
}

const usageNotices = async (
  store: DashboardStore,
  ports: DashboardPorts,
  crossing: DashboardUsageCrossing,
): Promise<void> => {
  const { workspace, limitId, limit, before, after, stops, rate } = crossing
  const what = DASHBOARD_NOTICE_WHAT[limitId]
  if (!what || (!stops && rate === null) || !limit || limit <= 0) return
  if (!ports.mail || !ports.appUrl) return
  const near = Math.ceil(limit * DASHBOARD_NOTICE_NEAR_SHARE)
  const reached = before < limit && after >= limit
  if (!reached && !(before < near && after >= near)) return
  const next = usageNextOf(crossing, reached)
  const told = noticeManagers(await noticeTeamOf(store, workspace.id))
  await noticed(store, ports, {
    workspaceId: workspace.id,
    kind: reached ? DASHBOARD_NOTICE_KINDS.USAGE_REACHED : DASHBOARD_NOTICE_KINDS.USAGE_NEAR,
    mark: `${limitId}:${limit}:${workspace.plan.renewsAt}`,
    to: told.map((member) => member.email),
    values: {
      [DASHBOARD_NOTICE_SLOTS.WORKSPACE]: workspace.name,
      [DASHBOARD_NOTICE_SLOTS.PLAN]: crossing.plan,
      [DASHBOARD_NOTICE_SLOTS.WHAT]: what,
      [DASHBOARD_NOTICE_SLOTS.USED]: noticeCount(after),
      [DASHBOARD_NOTICE_SLOTS.LIMIT]: noticeCount(limit),
      [DASHBOARD_NOTICE_SLOTS.NEXT]: `${next}${noticeRoomier(ports, workspace.plan, limitId, what)}`,
      [DASHBOARD_NOTICE_SLOTS.LINK]: noticeLink(ports, workspace.id, DASHBOARD_NOTICE_TABS.USAGE),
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

export const withdrawalNoticed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  invitation: DashboardMemberRow,
  by: string | null,
): Promise<void> => {
  try {
    const workspace = await store.recent(
      DASHBOARD_COLLECTIONS.WORKSPACES,
      invitation.workspaceId,
      invitation.workspaceId,
    )
    const name = workspace?.name ?? PRODUCT_NAME
    await noticed(store, ports, {
      workspaceId: invitation.workspaceId,
      kind: DASHBOARD_NOTICE_KINDS.INVITATION_WITHDRAWN,
      mark: invitation.id,
      to: [invitation.email],
      values: {
        [DASHBOARD_NOTICE_SLOTS.WORKSPACE]: name,
        [DASHBOARD_NOTICE_SLOTS.BY]: by?.trim() || dashboardNoticeTeamOf(name),
      },
    })
  } catch (error) {
    log.error('withdrawal_notice_failed', { workspaceId: invitation.workspaceId, error })
  }
}

const mailed = async (ports: DashboardPorts, row: DashboardNoticeRow): Promise<boolean> => {
  const letter = DASHBOARD_NOTICE_LETTERS[row.kind]
  if (!letter || !ports.mail) return true
  try {
    const sent = await ports.mail({
      to: row.to,
      ...(await systemLetterBody(letter, systemBrandOf(ports), {
        [DASHBOARD_NOTICE_SLOTS.LETTERS]: DASHBOARD_NOTICE_LETTERS_MEMBER,
        ...row.values,
      })),
    })
    return sent.accepted
  } catch (error) {
    log.error('notice_failed', { kind: row.kind, error })
    return false
  }
}

const reminded = async (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardNoticeRow,
): Promise<boolean> => {
  try {
    await renewalTold(store, ports, row)
    return true
  } catch (error) {
    log.error('renewal_notice_failed', { workspaceId: row.workspaceId, error })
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
  const left = await takeTurns(
    due,
    { lanes: 1, until: now + DASHBOARD_NOTICE_TICK_MS, now: ports.now },
    async (row) => {
      const reminder = row.to === ''
      const done = reminder ? await reminded(store, ports, row) : await mailed(ports, row)
      const tries = row.tries + 1
      const over = done || tries >= DASHBOARD_NOTICE_TRIES
      if (!done && over) {
        log.warn('notice_given_up', { kind: row.kind, workspaceId: row.workspaceId })
      }
      if (done && !reminder) sent += 1
      await store.adjust(DASHBOARD_COLLECTIONS.NOTICES, row.workspaceId, row.id, {
        at: now,
        set: { tries, dueAt: over ? null : now + DASHBOARD_NOTICE_LEASE_MS },
      })
    },
  )
  await handBack(store, DASHBOARD_COLLECTIONS.NOTICES, left, ports.now)
  return sent
}

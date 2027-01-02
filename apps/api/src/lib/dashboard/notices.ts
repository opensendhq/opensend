import { APP_PATHS } from '#api/constants/app-paths'
import { DASHBOARD_LOG_SCOPE, DASHBOARD_WORKSPACE_PARAM } from '#api/constants/dashboard'
import {
  DASHBOARD_NOTICE_DATE_FORMAT,
  DASHBOARD_NOTICE_DATE_LOCALE,
  DASHBOARD_NOTICE_ID_LENGTH,
  DASHBOARD_NOTICE_ID_PREFIX,
  DASHBOARD_NOTICE_KINDS,
  DASHBOARD_NOTICE_LARGER_WAITS,
  DASHBOARD_NOTICE_LETTERS_MEMBER,
  DASHBOARD_NOTICE_MARK_JOIN,
  DASHBOARD_NOTICE_NUMBER_LOCALE,
  DASHBOARD_NOTICE_OUTCOMES,
  DASHBOARD_NOTICE_SENDING_WAITS,
  DASHBOARD_NOTICE_SLOTS,
  DASHBOARD_NOTICE_SWITCHED,
  DASHBOARD_NOTICE_TAB_PARAM,
  DASHBOARD_NOTICE_VIEW_PARAM,
  DASHBOARD_NOTICE_TABS,
  DASHBOARD_NOTICE_WHAT,
  dashboardNoticeLargestPlan,
  dashboardNoticeLettersOf,
  dashboardNoticeMoney,
  dashboardNoticeNearCosts,
  dashboardNoticeNearStops,
  dashboardNoticeNextPlan,
  dashboardNoticePlanWaits,
  dashboardNoticeReachedCosts,
  dashboardNoticeReachedStops,
  dashboardNoticeTeamOf,
} from '#api/constants/dashboard-notices'
import { DASHBOARD_NOTICE_NEAR_SHARE } from '#api/constants/dashboard-notice-marks'
import {
  DASHBOARD_SENDING_LIMITS,
  dashboardPlanAbove,
  dashboardPlanOffer,
  dashboardPlanWaits,
} from '#api/constants/dashboard-plans'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_MEMBER_STATUSES,
} from '#api/constants/dashboard-sets'
import { PRODUCT_NAME } from '#api/constants/product-config'
import { createLog } from '#api/lib/log'
import type {
  DashboardMemberRow,
  DashboardPlanRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardNoticeDraft,
  DashboardNoticeRow,
  DashboardReminderDraft,
  DashboardUsageCrossing,
} from '#api/types/interfaces/dashboard-notices'
import type { DashboardLimitId } from '#api/types/types/dashboard'
import type {
  DashboardNoticeKind,
  DashboardNoticeTab,
  DashboardNoticeView,
} from '#api/types/types/dashboard-notices'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const noticeDate = (at: number): string =>
  new Intl.DateTimeFormat(DASHBOARD_NOTICE_DATE_LOCALE, DASHBOARD_NOTICE_DATE_FORMAT).format(at)

export const noticeCount = (value: number): string =>
  value.toLocaleString(DASHBOARD_NOTICE_NUMBER_LOCALE)

export const noticeLink = (
  ports: DashboardPorts,
  workspaceId: string,
  tab: DashboardNoticeTab,
  view?: DashboardNoticeView,
): string => {
  const page = `${ports.appUrl ?? ''}${APP_PATHS.DASHBOARD_SETTINGS}?${DASHBOARD_NOTICE_TAB_PARAM}=${tab}`
  const shown = view ? `${page}&${DASHBOARD_NOTICE_VIEW_PARAM}=${view}` : page
  return `${shown}&${DASHBOARD_WORKSPACE_PARAM}=${workspaceId}`
}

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
  { workspaceId, kind, team }: DashboardNoticeDraft,
): Promise<Map<string, boolean> | null> => {
  const switched = DASHBOARD_NOTICE_SWITCHED[kind]
  if (!switched && !team) return null
  const members = team ?? (await noticeTeamOf(store, workspaceId))
  return new Map(
    members.map(({ email, notices }) => [
      addressOf(email),
      !switched || notices?.[switched] !== false,
    ]),
  )
}

const lettersNoteOf = (isMember: boolean, { kind, values }: DashboardNoticeDraft): string => {
  if (!isMember) {
    return dashboardNoticeLettersOf(values[DASHBOARD_NOTICE_SLOTS.WORKSPACE] ?? PRODUCT_NAME)
  }
  return DASHBOARD_NOTICE_SWITCHED[kind] ? DASHBOARD_NOTICE_LETTERS_MEMBER : ''
}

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
      outcome: DASHBOARD_NOTICE_OUTCOMES.WAITING,
    }
    if (await store.insert(DASHBOARD_COLLECTIONS.NOTICES, row)) queued += 1
  }
  return queued
}

export const remindersKept = async (
  store: DashboardStore,
  ports: DashboardPorts,
  drafts: DashboardReminderDraft[],
): Promise<void> => {
  if (!ports.mail || !ports.appUrl || drafts.length === 0) return
  const rows = await Promise.all(
    drafts.map(
      async ({ workspaceId, kind, mark, dueAt, values }): Promise<DashboardNoticeRow> => ({
        id: await noticeIdOf(ports, workspaceId, kind, mark, ''),
        workspaceId,
        createdAt: dueAt,
        updatedAt: ports.now(),
        kind,
        to: '',
        values,
        dueAt,
        tries: 0,
        outcome: DASHBOARD_NOTICE_OUTCOMES.WAITING,
      }),
    ),
  )
  await store.insertMany(DASHBOARD_COLLECTIONS.NOTICES, rows)
}

const usageNextOf = (
  { workspace, rate, limit }: DashboardUsageCrossing,
  reached: boolean,
): string => {
  const date = noticeDate(workspace.plan.renewsAt)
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

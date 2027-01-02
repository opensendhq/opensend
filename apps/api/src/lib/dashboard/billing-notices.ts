import { APP_PATHS } from '#api/constants/app-paths'
import { moneyText } from '#api/constants/currency'
import { DASHBOARD_WORKSPACE_PARAM } from '#api/constants/dashboard'
import { DASHBOARD_UNPAID_PLAN } from '#api/constants/dashboard-defaults'
import {
  DASHBOARD_BILLING_NOTICES,
  DASHBOARD_NOTICE_BILL_AHEAD_MS,
  DASHBOARD_NOTICE_BILL_LEAST_CENTS,
  DASHBOARD_NOTICE_CANCEL_FREE,
  DASHBOARD_NOTICE_CANCEL_LOCKED,
  DASHBOARD_NOTICE_CANCELLATION,
  DASHBOARD_NOTICE_CARD_AHEAD_MS,
  DASHBOARD_NOTICE_CARD_KINDS,
  DASHBOARD_NOTICE_DATED,
  DASHBOARD_NOTICE_DATE_LOCALE,
  DASHBOARD_NOTICE_DAY_MS,
  DASHBOARD_NOTICE_END_COMES,
  DASHBOARD_NOTICE_END_NEAR,
  DASHBOARD_NOTICE_ENDED_FREE,
  DASHBOARD_NOTICE_ENDED_LOCKED,
  DASHBOARD_NOTICE_ENDED_OWES,
  DASHBOARD_NOTICE_ENDING_AHEAD_MS,
  DASHBOARD_NOTICE_ENDING_GAP_MS,
  DASHBOARD_NOTICE_EXTRAS,
  DASHBOARD_NOTICE_FIRST_KINDS,
  DASHBOARD_NOTICE_HOLD_FREE,
  DASHBOARD_NOTICE_HOLD_LOCKED,
  DASHBOARD_NOTICE_KEYS,
  DASHBOARD_NOTICE_KINDS,
  DASHBOARD_NOTICE_LINK_SELLS,
  DASHBOARD_NOTICE_MARK_JOIN,
  DASHBOARD_NOTICE_MONTH_FORMAT,
  DASHBOARD_NOTICE_MOVE_MS,
  DASHBOARD_NOTICE_NEW_LIMITS,
  DASHBOARD_NOTICE_OPEN_AFTER_MS,
  DASHBOARD_NOTICE_OWED_AFTER_MS,
  DASHBOARD_NOTICE_OWES_ENDED,
  DASHBOARD_NOTICE_OWES_PAID,
  DASHBOARD_NOTICE_PAID_KINDS,
  DASHBOARD_NOTICE_PAYMENT_COMES,
  DASHBOARD_NOTICE_PAYMENT_SOON,
  DASHBOARD_NOTICE_PERIODS,
  DASHBOARD_NOTICE_PLANNED_CHANGE,
  DASHBOARD_NOTICE_RECEIPT_KINDS,
  DASHBOARD_NOTICE_RENEWAL_AHEAD_MS,
  DASHBOARD_NOTICE_RENEWS,
  DASHBOARD_NOTICE_SETTLED_ENDED,
  DASHBOARD_NOTICE_SETTLED_PAID,
  DASHBOARD_NOTICE_SLOTS,
  DASHBOARD_NOTICE_SOON_MS,
  DASHBOARD_NOTICE_PAYMENTS_KINDS,
  DASHBOARD_NOTICE_TABS,
  DASHBOARD_NOTICE_VIEWS,
  DASHBOARD_NOTICE_TAX_LATER,
  DASHBOARD_NOTICE_TURNED,
  DASHBOARD_NOTICE_UNPAID_KINDS,
  DASHBOARD_NOTICE_WHY_EARLY,
  DASHBOARD_NOTICE_WHY_OVER,
  DASHBOARD_NOTICE_WHY_UNPAID,
  dashboardNoticeArrived,
  dashboardNoticeBack,
  dashboardNoticeCard,
  dashboardNoticeCosts,
  dashboardNoticeEndsAfter,
  dashboardNoticeGoesOn,
  dashboardNoticeMoney,
  dashboardNoticeMoves,
  dashboardNoticePaidUntil,
  dashboardNoticePays,
  dashboardNoticePlan,
  dashboardNoticeTeam,
} from '#api/constants/dashboard-notices'
import {
  DASHBOARD_PLANS,
  dashboardPlanOffer,
  dashboardPlanPriceCents,
} from '#api/constants/dashboard-plans'
import {
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_MEMBER_ROLES,
} from '#api/constants/dashboard-sets'
import { unpaidPlanOf } from '#api/lib/dashboard/billing'
import {
  noticeDate,
  noticed,
  noticeLink,
  noticeTeamOf,
  remindersKept,
} from '#api/lib/dashboard/notices'
import { retried } from '#api/lib/dashboard/retried'
import type {
  DashboardBillingCardChange,
  DashboardBillingChange,
  DashboardBillingInvoice,
  DashboardBillingInvoices,
  DashboardBillingRefund,
  DashboardMemberRow,
  DashboardPlanOffer,
  DashboardPlanRow,
  DashboardPorts,
  DashboardStore,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardBillingLetter,
  DashboardBillingOutcome,
  DashboardNoticeRow,
  DashboardReminderDraft,
} from '#api/types/interfaces/dashboard-notices'
import type {
  DashboardNoticeKind,
  DashboardNoticeView,
  DashboardReminderTold,
} from '#api/types/types/dashboard-notices'
import type { DashboardBillingInterval } from '#api/types/types/dashboard-sets'

const monthOf = (at: number): string =>
  new Intl.DateTimeFormat(DASHBOARD_NOTICE_DATE_LOCALE, DASHBOARD_NOTICE_MONTH_FORMAT).format(at)

const dayOf = (at: number): number => Math.floor(at / DASHBOARD_NOTICE_DAY_MS)

const ownerIn = (team: DashboardMemberRow[]): DashboardMemberRow | undefined =>
  team.find((member) => member.role === DASHBOARD_MEMBER_ROLES.OWNER)

const viewOf = (kind: DashboardNoticeKind): DashboardNoticeView | undefined =>
  DASHBOARD_NOTICE_PAYMENTS_KINDS.includes(kind) ? DASHBOARD_NOTICE_VIEWS.PAYMENTS : undefined

const workspaceTold = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspace: DashboardWorkspaceRow,
  { kind, mark, values, tab = DASHBOARD_NOTICE_TABS.BILLING }: DashboardBillingLetter,
): Promise<boolean> => {
  const team = await noticeTeamOf(store, workspace.id)
  const queued = await noticed(store, ports, {
    workspaceId: workspace.id,
    kind,
    mark,
    team,
    to: [ownerIn(team)?.email, workspace.billingEmail],
    values: {
      [DASHBOARD_NOTICE_SLOTS.WORKSPACE]: workspace.name,
      [DASHBOARD_NOTICE_SLOTS.LINK]: noticeLink(ports, workspace.id, tab, viewOf(kind)),
      ...values,
    },
  })
  return queued > 0
}

const endsOf = (endsFrom: number, now: number): string => {
  const payBy = endsFrom - DASHBOARD_NOTICE_DAY_MS
  return dayOf(payBy) < dayOf(now)
    ? DASHBOARD_NOTICE_END_NEAR
    : dashboardNoticeEndsAfter(noticeDate(payBy))
}

export const invoiceValues = (
  invoice: DashboardBillingInvoice,
  now: number,
): Record<string, string> => {
  const { number, product, currency, charged, nextTryAt, endsFrom, link, totalCents } = invoice
  const money = (slot: string, cents: number): Record<string, string> =>
    cents > 0 ? { [slot]: moneyText(cents, currency) } : {}
  const isAhead = nextTryAt !== null && nextTryAt > now
  return {
    ...(number ? { [DASHBOARD_NOTICE_SLOTS.INVOICE]: number } : {}),
    ...(product ? { [DASHBOARD_NOTICE_SLOTS.FOR]: product } : {}),
    ...(link ? { [DASHBOARD_NOTICE_SLOTS.PAPER]: link } : {}),
    ...money(DASHBOARD_NOTICE_SLOTS.TAX, invoice.taxCents),
    ...money(DASHBOARD_NOTICE_SLOTS.CREDIT, invoice.creditCents),
    ...money(DASHBOARD_NOTICE_SLOTS.BROUGHT, invoice.broughtCents),
    ...money(DASHBOARD_NOTICE_SLOTS.MOVED, invoice.movedCents),
    ...money(DASHBOARD_NOTICE_SLOTS.DUE, invoice.dueCents),
    ...(charged
      ? { [DASHBOARD_NOTICE_SLOTS.CHARGED]: moneyText(charged.cents, charged.currency) }
      : {}),
    ...(isAhead ? { [DASHBOARD_NOTICE_SLOTS.RETRY]: noticeDate(nextTryAt) } : {}),
    ...(endsFrom === null ? {} : { [DASHBOARD_NOTICE_SLOTS.ENDS]: endsOf(endsFrom, now) }),
    ...(totalCents < 0
      ? money(DASHBOARD_NOTICE_SLOTS.LEFT, -totalCents)
      : { [DASHBOARD_NOTICE_SLOTS.TOTAL]: moneyText(totalCents, currency) }),
  }
}

const turnOf = ({ id, next }: DashboardPlanRow): string => {
  if (!next) return DASHBOARD_NOTICE_RENEWS
  return next.planId === id
    ? dashboardNoticePays(next.interval)
    : dashboardNoticeMoves(DASHBOARD_PLANS[next.planId].name)
}

const lastPaidDayOf = ({ cancelsAt, paidUntil }: DashboardPlanRow): number | null => {
  const days = [cancelsAt, paidUntil].filter((day) => typeof day === 'number')
  return days.length > 0 ? Math.min(...days) : null
}

const paidOf = (plan: DashboardPlanRow, now: number, unpaid: string): string => {
  const until = lastPaidDayOf(plan)
  return until !== null && until > now ? dashboardNoticePaidUntil(noticeDate(until)) : unpaid
}

const changedOf = ({ before, plan }: DashboardBillingOutcome, now: number): string => {
  const paid = paidOf(plan, now, DASHBOARD_NOTICE_PAYMENT_SOON)
  return before.id === plan.id ? paid : `${paid} ${DASHBOARD_NOTICE_NEW_LIMITS}`
}

const isLocked = (planId: string): boolean => planId === DASHBOARD_UNPAID_PLAN.id

const holdOf = ({ id }: DashboardPlanRow): string =>
  isLocked(id) ? DASHBOARD_NOTICE_HOLD_LOCKED : DASHBOARD_NOTICE_HOLD_FREE

const owesOf = ({ interval }: DashboardPlanRow): string =>
  interval ? DASHBOARD_NOTICE_OWES_PAID : DASHBOARD_NOTICE_OWES_ENDED

const unpaidOf = (plan: DashboardPlanRow): string => (plan.held ? holdOf(plan) : owesOf(plan))

const endsIn = (planId: string): string =>
  isLocked(planId) ? DASHBOARD_NOTICE_CANCEL_LOCKED : DASHBOARD_NOTICE_CANCEL_FREE

const backOf = (
  { workspace, about, change: { invoices } }: DashboardBillingOutcome,
  invoiceId: string | null,
): string => {
  const isPaid = !invoices || invoiceId !== null
  return isPaid
    ? dashboardNoticeArrived(workspace.name, about)
    : dashboardNoticeBack(workspace.name, about)
}

const stateOf = (
  kind: DashboardNoticeKind,
  outcome: DashboardBillingOutcome,
  invoiceId: string | null,
): string => {
  const { at, plan, falls } = outcome
  if (kind === DASHBOARD_NOTICE_KINDS.PLAN_KEPT) return turnOf(plan)
  if (kind === DASHBOARD_NOTICE_KINDS.PLAN_PLANNED) return turnOf(plan)
  if (kind === DASHBOARD_NOTICE_KINDS.PLAN_CHANGED) return changedOf(outcome, at)
  if (kind === DASHBOARD_NOTICE_KINDS.PAYMENT_RECOVERED) return backOf(outcome, invoiceId)
  if (kind === DASHBOARD_NOTICE_KINDS.PLAN_CANCELLED) return endsIn(falls)
  if (kind === DASHBOARD_NOTICE_KINDS.EXTRA_PAID) {
    return plan.interval ? DASHBOARD_NOTICE_SETTLED_PAID : DASHBOARD_NOTICE_SETTLED_ENDED
  }
  if (DASHBOARD_NOTICE_UNPAID_KINDS.includes(kind)) return unpaidOf(plan)
  const ended = isLocked(falls) ? DASHBOARD_NOTICE_ENDED_LOCKED : DASHBOARD_NOTICE_ENDED_FREE
  return plan.owes ? `${ended} ${DASHBOARD_NOTICE_ENDED_OWES}` : ended
}

const endComes = ({ held }: DashboardPlanRow): string => (held ? DASHBOARD_NOTICE_END_COMES : '')

const unpaidWhatOf = ({ held }: DashboardPlanRow): string => {
  const plan = held ? dashboardPlanOffer(held) : null
  return plan ? dashboardNoticePlan(plan.name) : DASHBOARD_NOTICE_EXTRAS
}

const whyEnded = ({ held, cancelsAt, paidUntil }: DashboardPlanRow, now: number): string => {
  if (held) return DASHBOARD_NOTICE_WHY_UNPAID
  const over = cancelsAt ?? paidUntil ?? now
  return over - now < DASHBOARD_NOTICE_DAY_MS
    ? DASHBOARD_NOTICE_WHY_OVER
    : DASHBOARD_NOTICE_WHY_EARLY
}

const costsOf = (offer: DashboardPlanOffer, interval: DashboardBillingInterval): string =>
  dashboardNoticeCosts(
    offer.name,
    interval,
    dashboardNoticeMoney(dashboardPlanPriceCents(offer, interval)),
  )

const wordsOf = (
  kind: DashboardNoticeKind,
  { at, before, plan, removed }: DashboardBillingOutcome,
  managed: boolean,
): Record<string, string> => {
  const { AMOUNT, ENDS, NEXT, TEAM, WHAT, WHY } = DASHBOARD_NOTICE_SLOTS
  if (kind === DASHBOARD_NOTICE_KINDS.PLAN_KEPT) {
    return {
      [WHAT]: before.cancelsAt ? DASHBOARD_NOTICE_CANCELLATION : DASHBOARD_NOTICE_PLANNED_CHANGE,
    }
  }
  if (kind === DASHBOARD_NOTICE_KINDS.PLAN_PLANNED && plan.next) {
    const { planId, interval } = plan.next
    return { [AMOUNT]: costsOf(DASHBOARD_PLANS[planId], interval) }
  }
  if (kind === DASHBOARD_NOTICE_KINDS.PAYMENT_RECOVERED) {
    return { [NEXT]: paidOf(plan, at, DASHBOARD_NOTICE_PAYMENT_COMES) }
  }
  if (kind === DASHBOARD_NOTICE_KINDS.PAYMENT_FAILED) return { [ENDS]: endComes(plan) }
  if (kind === DASHBOARD_NOTICE_KINDS.PAYMENT_CONFIRM) {
    return { [WHAT]: unpaidWhatOf(plan), [ENDS]: endComes(plan) }
  }
  if (kind === DASHBOARD_NOTICE_KINDS.PLAN_ENDED) {
    return { [WHY]: whyEnded(before, at), [TEAM]: dashboardNoticeTeam(removed.length) }
  }
  return managed && DASHBOARD_NOTICE_FIRST_KINDS.includes(kind)
    ? { [NEXT]: DASHBOARD_NOTICE_LINK_SELLS }
    : {}
}

const kindOf = ({
  event,
  opened,
  change: { invoices },
}: DashboardBillingOutcome): DashboardNoticeKind | null => {
  if (opened) return DASHBOARD_NOTICE_KINDS.WORKSPACE_READY
  const kind = event ? DASHBOARD_BILLING_NOTICES[event] : null
  const isUnpaid = kind === null || DASHBOARD_NOTICE_UNPAID_KINDS.includes(kind)
  return invoices?.confirm && isUnpaid ? DASHBOARD_NOTICE_KINDS.PAYMENT_CONFIRM : kind
}

const invoicesFor = (
  kind: DashboardNoticeKind,
  { plan, extras, told, unpaid }: DashboardBillingInvoices,
): (string | null)[] => {
  if (kind === DASHBOARD_NOTICE_KINDS.PAYMENT_RECOVERED) return [plan, told]
  if (DASHBOARD_NOTICE_PAID_KINDS.includes(kind)) return [plan]
  if (DASHBOARD_NOTICE_UNPAID_KINDS.includes(kind)) return [unpaid]
  return kind === DASHBOARD_NOTICE_KINDS.EXTRA_PAID ? [told, extras] : []
}

const invoiceIdOf = (
  kind: DashboardNoticeKind,
  invoices: DashboardBillingInvoices | undefined,
  receipted: Set<string>,
): string | null => {
  const isReceipt = DASHBOARD_NOTICE_RECEIPT_KINDS.includes(kind)
  const ids = invoices ? invoicesFor(kind, invoices) : []
  return ids.find((id) => id !== null && !(isReceipt && receipted.has(id))) ?? null
}

const markOf = (
  kind: DashboardNoticeKind,
  { at, plan }: DashboardBillingOutcome,
  invoiceId: string | null,
): string => {
  if (kind === DASHBOARD_NOTICE_KINDS.WORKSPACE_READY) return kind
  if (kind === DASHBOARD_NOTICE_KINDS.PAYMENT_CONFIRM && invoiceId) return invoiceId
  const day = dayOf(at)
  const turned = DASHBOARD_NOTICE_TURNED.includes(kind) ? (plan.toldAt ?? day) : day
  return [
    plan.id,
    plan.interval ?? '',
    plan.paidUntil ?? '',
    plan.cancelsAt ?? '',
    turned,
  ].join(DASHBOARD_NOTICE_MARK_JOIN)
}

const untilOf = (
  kind: DashboardNoticeKind,
  { plan, change }: DashboardBillingOutcome,
): number | null => {
  const { PLAN_CANCELLED, PLAN_KEPT, PLAN_PLANNED } = DASHBOARD_NOTICE_KINDS
  const startsAt = plan.next?.startsAt
  const day = lastPaidDayOf(plan)
  if (kind === PLAN_CANCELLED) return plan.cancelsAt ?? day
  if (kind === PLAN_PLANNED) return startsAt ?? day
  return kind === PLAN_KEPT ? (startsAt ?? change.turnsAt ?? day) : day
}

const justMoved = async (
  store: DashboardStore,
  workspaceId: string,
  now: number,
): Promise<boolean> => {
  const rows = await store.rows(DASHBOARD_COLLECTIONS.NOTICES, {
    workspaceId,
    filters: { kind: DASHBOARD_NOTICE_KINDS.PLAN_CHANGED },
    since: now - DASHBOARD_NOTICE_MOVE_MS,
    limit: 1,
    offset: 0,
  })
  return rows.length > 0
}

const invoiceNamedBy = ({ values }: DashboardNoticeRow): string =>
  values[DASHBOARD_NOTICE_KEYS.INVOICE_ID] ?? ''

const receiptsOf = async (
  store: DashboardStore,
  workspaceId: string,
): Promise<DashboardNoticeRow[]> => {
  const rows = await store.rows(DASHBOARD_COLLECTIONS.NOTICES, {
    workspaceId,
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  return rows.filter(({ kind, to }) => to !== '' && DASHBOARD_NOTICE_RECEIPT_KINDS.includes(kind))
}

const receiptedBefore = async (
  store: DashboardStore,
  outcome: DashboardBillingOutcome,
): Promise<Set<string>> => {
  const kind = kindOf(outcome)
  if (kind === null || !DASHBOARD_NOTICE_RECEIPT_KINDS.includes(kind)) return new Set()
  const receipts = await receiptsOf(store, outcome.workspace.id)
  const others = receipts.filter((row) => row.kind !== kind || row.createdAt < outcome.at)
  return new Set(others.map(invoiceNamedBy))
}

const planNoticed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  outcome: DashboardBillingOutcome,
  receipted: Set<string>,
): Promise<void> => {
  const kind = kindOf(outcome)
  if (!kind || !ports.mail || !ports.appUrl) return
  const { at, workspace, plan, change, opened } = outcome
  const until = untilOf(kind, outcome)
  if (DASHBOARD_NOTICE_DATED.includes(kind) && until === null) return
  const isRenewal = kind === DASHBOARD_NOTICE_KINDS.PLAN_RENEWED
  if (isRenewal && (await justMoved(store, workspace.id, at))) return
  const invoiceId = invoiceIdOf(kind, change.invoices, receipted)
  await workspaceTold(store, ports, workspace, {
    kind,
    mark: markOf(kind, outcome, invoiceId),
    values: {
      [DASHBOARD_NOTICE_SLOTS.PLAN]: outcome.about,
      [DASHBOARD_NOTICE_SLOTS.PERIOD]:
        DASHBOARD_NOTICE_PERIODS[plan.interval ?? DASHBOARD_BILLING_INTERVALS.MONTH],
      [DASHBOARD_NOTICE_SLOTS.DATE]: until === null ? '' : noticeDate(until),
      [DASHBOARD_NOTICE_SLOTS.STATE]: stateOf(kind, outcome, invoiceId),
      ...wordsOf(kind, outcome, ports.billing?.managed === true),
      ...(invoiceId ? { [DASHBOARD_NOTICE_KEYS.INVOICE_ID]: invoiceId } : {}),
      ...(opened
        ? {
            [DASHBOARD_NOTICE_SLOTS.LINK]: `${ports.appUrl}${APP_PATHS.DASHBOARD}?${DASHBOARD_WORKSPACE_PARAM}=${workspace.id}`,
          }
        : {}),
    },
  })
}

const accessNoticed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  { at, workspace, removed, change }: DashboardBillingOutcome,
): Promise<void> => {
  if (removed.length === 0) return
  const owner = ownerIn(await noticeTeamOf(store, workspace.id))
  for (const member of removed) {
    await noticed(store, ports, {
      workspaceId: workspace.id,
      kind: DASHBOARD_NOTICE_KINDS.ACCESS_ENDED,
      mark: String(change.endedAt ?? dayOf(at)),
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

const datedReminder = (
  workspaceId: string,
  kind: DashboardNoticeKind,
  at: number,
  aheadMs: number,
): DashboardReminderDraft => ({
  workspaceId,
  kind,
  mark: String(at),
  dueAt: at - aheadMs,
  values: { [DASHBOARD_NOTICE_KEYS.AT]: String(at) },
})

const cardLook = (workspaceId: string, mark: string, now: number): DashboardReminderDraft => ({
  workspaceId,
  kind: DASHBOARD_NOTICE_KINDS.CARD_EXPIRING,
  mark,
  dueAt: now + DASHBOARD_NOTICE_SOON_MS,
  values: {},
})

const remindersOf = (outcome: DashboardBillingOutcome): DashboardReminderDraft[] => {
  const { at: now, workspace, plan, change } = outcome
  const { id } = workspace
  const kind = kindOf(outcome)
  const renewsAt = yearlyRenewalOf(plan)
  const { cancelsAt } = plan
  const billsAt = plan.interval ? change.billsAt : null
  const unpaid = plan.held || plan.owes ? change.invoices?.unpaid : null
  const again = plan.held ? DASHBOARD_NOTICE_OPEN_AFTER_MS : DASHBOARD_NOTICE_OWED_AFTER_MS
  const { RENEWAL_AHEAD, PLAN_ENDING, BILL_AHEAD, PAYMENT_OPEN } = DASHBOARD_NOTICE_KINDS
  const ending = cancelsAt
    ? datedReminder(id, PLAN_ENDING, cancelsAt, DASHBOARD_NOTICE_ENDING_AHEAD_MS)
    : null
  return [
    ...(renewsAt
      ? [datedReminder(id, RENEWAL_AHEAD, renewsAt, DASHBOARD_NOTICE_RENEWAL_AHEAD_MS)]
      : []),
    ...(ending && ending.dueAt - now > DASHBOARD_NOTICE_ENDING_GAP_MS ? [ending] : []),
    ...(billsAt ? [datedReminder(id, BILL_AHEAD, billsAt, DASHBOARD_NOTICE_BILL_AHEAD_MS)] : []),
    ...(unpaid
      ? again.map((after) => ({
          workspaceId: id,
          kind: PAYMENT_OPEN,
          mark: [unpaid, after].join(DASHBOARD_NOTICE_MARK_JOIN),
          dueAt: now + after,
          values: { [DASHBOARD_NOTICE_KEYS.INVOICE_ID]: unpaid },
        }))
      : []),
    ...(kind && plan.subscriptionId && DASHBOARD_NOTICE_CARD_KINDS.includes(kind)
      ? [cardLook(id, [plan.subscriptionId, dayOf(now)].join(DASHBOARD_NOTICE_MARK_JOIN), now)]
      : []),
  ].filter(({ dueAt }) => dueAt > now)
}

export const billingNoticed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  outcome: DashboardBillingOutcome,
): Promise<void> => {
  const receipted = await retried(ports, () => receiptedBefore(store, outcome))
  await retried(ports, () => planNoticed(store, ports, outcome, receipted))
  await retried(ports, () => accessNoticed(store, ports, outcome))
  await retried(ports, () => remindersKept(store, ports, remindersOf(outcome)))
}

const workspaceOf = (
  store: DashboardStore,
  workspaceId: string,
): Promise<DashboardWorkspaceRow | null> =>
  store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)

export const invoiceNoticed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  { workspaceId, invoices }: DashboardBillingChange,
): Promise<void> => {
  const invoiceId = invoices?.told
  if (!invoiceId) return
  const look: DashboardReminderDraft = {
    workspaceId,
    kind: DASHBOARD_NOTICE_KINDS.INVOICE_PAID,
    mark: invoiceId,
    dueAt: ports.now() + DASHBOARD_NOTICE_SOON_MS,
    values: { [DASHBOARD_NOTICE_KEYS.INVOICE_ID]: invoiceId },
  }
  await retried(ports, async () => {
    if (await workspaceOf(store, workspaceId)) await remindersKept(store, ports, [look])
  })
}

export const cardNoticed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  { id, workspaceId }: DashboardBillingCardChange,
): Promise<void> => {
  if (!(await workspaceOf(store, workspaceId))) return
  await remindersKept(store, ports, [cardLook(workspaceId, id, ports.now())])
}

export const refundNoticed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  { id, workspaceId, invoiceId, cents, currency }: DashboardBillingRefund,
): Promise<boolean> => {
  if (!(await workspaceOf(store, workspaceId))) return false
  const look: DashboardReminderDraft = {
    workspaceId,
    kind: DASHBOARD_NOTICE_KINDS.PAYMENT_REFUNDED,
    mark: id,
    dueAt: ports.now() + DASHBOARD_NOTICE_SOON_MS,
    values: {
      [DASHBOARD_NOTICE_SLOTS.REFUND]: moneyText(cents, currency),
      ...(invoiceId ? { [DASHBOARD_NOTICE_KEYS.INVOICE_ID]: invoiceId } : {}),
    },
  }
  await remindersKept(store, ports, [look])
  return true
}

const momentOf = ({ values }: DashboardNoticeRow): number =>
  Number(values[DASHBOARD_NOTICE_KEYS.AT])

const renewalTold: DashboardReminderTold = async (store, ports, reminder) => {
  const renewsAt = momentOf(reminder)
  const workspace = await workspaceOf(store, reminder.workspaceId)
  if (!workspace || renewsAt <= ports.now()) return false
  const { plan } = workspace
  const offer = dashboardPlanOffer(plan.id)
  if (!offer || yearlyRenewalOf(plan) !== renewsAt) return false
  const paid = plan.next ? DASHBOARD_PLANS[plan.next.planId] : offer
  const interval = plan.next?.interval ?? DASHBOARD_BILLING_INTERVALS.YEAR
  return workspaceTold(store, ports, workspace, {
    kind: DASHBOARD_NOTICE_KINDS.RENEWAL_AHEAD,
    mark: String(renewsAt),
    values: {
      [DASHBOARD_NOTICE_SLOTS.PLAN]: offer.name,
      [DASHBOARD_NOTICE_SLOTS.STATE]: turnOf(plan),
      [DASHBOARD_NOTICE_SLOTS.DATE]: noticeDate(renewsAt),
      [DASHBOARD_NOTICE_SLOTS.AMOUNT]: costsOf(paid, interval),
    },
  })
}

const endingTold: DashboardReminderTold = async (store, ports, reminder) => {
  const endsAt = momentOf(reminder)
  const workspace = await workspaceOf(store, reminder.workspaceId)
  if (!workspace || endsAt <= ports.now() || workspace.plan.cancelsAt !== endsAt) return false
  const { id: falls } = await unpaidPlanOf(store, workspace)
  return workspaceTold(store, ports, workspace, {
    kind: DASHBOARD_NOTICE_KINDS.PLAN_ENDING,
    mark: String(endsAt),
    values: {
      [DASHBOARD_NOTICE_SLOTS.PLAN]: workspace.plan.name,
      [DASHBOARD_NOTICE_SLOTS.DATE]: noticeDate(endsAt),
      [DASHBOARD_NOTICE_SLOTS.STATE]: endsIn(falls),
    },
  })
}

const billAheadTold: DashboardReminderTold = async (store, ports, reminder) => {
  const billsAt = momentOf(reminder)
  const now = ports.now()
  const workspace = await workspaceOf(store, reminder.workspaceId)
  const { interval, subscriptionId, name } = workspace?.plan ?? {}
  if (!workspace || !ports.billing || !interval || !subscriptionId || billsAt <= now) return false
  const invoice = await ports.billing.upcoming(subscriptionId)
  if (!invoice?.extras || invoice.extrasAt !== billsAt) return false
  if (invoice.dueCents < DASHBOARD_NOTICE_BILL_LEAST_CENTS) return false
  return workspaceTold(store, ports, workspace, {
    kind: DASHBOARD_NOTICE_KINDS.BILL_AHEAD,
    mark: String(billsAt),
    tab: DASHBOARD_NOTICE_TABS.USAGE,
    values: {
      ...invoiceValues(invoice, now),
      [DASHBOARD_NOTICE_SLOTS.PLAN]: name ?? '',
      [DASHBOARD_NOTICE_SLOTS.DATE]: noticeDate(billsAt),
      [DASHBOARD_NOTICE_SLOTS.NEXT]: invoice.taxCents > 0 ? '' : DASHBOARD_NOTICE_TAX_LATER,
    },
  })
}

const openPaymentTold: DashboardReminderTold = async (store, ports, reminder) => {
  const invoiceId = invoiceNamedBy(reminder)
  const workspace = await workspaceOf(store, reminder.workspaceId)
  const plan = workspace?.plan
  if (!workspace || !plan || !ports.billing || !(plan.held || plan.owes)) return false
  const invoice = await ports.billing.invoice(invoiceId)
  if (!invoice?.open || invoice.going) return false
  return workspaceTold(store, ports, workspace, {
    kind: DASHBOARD_NOTICE_KINDS.PAYMENT_OPEN,
    mark: reminder.id,
    values: {
      [DASHBOARD_NOTICE_SLOTS.WHAT]: unpaidWhatOf(plan),
      [DASHBOARD_NOTICE_SLOTS.STATE]: unpaidOf(plan),
      [DASHBOARD_NOTICE_SLOTS.ENDS]: endComes(plan),
      [DASHBOARD_NOTICE_KEYS.INVOICE_ID]: invoiceId,
    },
  })
}

const cardTold: DashboardReminderTold = async (store, ports, reminder) => {
  const now = ports.now()
  const { workspaceId } = reminder
  const workspace = await workspaceOf(store, workspaceId)
  const { interval, subscriptionId, cancelsAt, paidUntil, name } = workspace?.plan ?? {}
  if (!workspace || !ports.billing || !interval || !subscriptionId) return false
  const card = await ports.billing.card(subscriptionId)
  if (!card || card.expiresAt <= now || (cancelsAt && cancelsAt <= card.expiresAt)) return false
  const kind = DASHBOARD_NOTICE_KINDS.CARD_EXPIRING
  const mark = [card.last4, card.expiresAt].join(DASHBOARD_NOTICE_MARK_JOIN)
  const dueAt = card.expiresAt - DASHBOARD_NOTICE_CARD_AHEAD_MS
  if (dueAt > now) {
    await remindersKept(store, ports, [{ workspaceId, kind, mark, dueAt, values: {} }])
    return false
  }
  return workspaceTold(store, ports, workspace, {
    kind,
    mark,
    values: {
      [DASHBOARD_NOTICE_SLOTS.PLAN]: name ?? '',
      [DASHBOARD_NOTICE_SLOTS.CARD]: dashboardNoticeCard(card.brand, card.last4),
      [DASHBOARD_NOTICE_SLOTS.DATE]: monthOf(card.expiresAt - 1),
      ...(paidUntil ? { [DASHBOARD_NOTICE_SLOTS.RENEWS]: noticeDate(paidUntil) } : {}),
    },
  })
}

const invoiceTold: DashboardReminderTold = async (store, ports, reminder) => {
  const { workspaceId } = reminder
  const invoiceId = invoiceNamedBy(reminder)
  const [workspace, receipts] = await Promise.all([
    workspaceOf(store, workspaceId),
    receiptsOf(store, workspaceId),
  ])
  if (!workspace || receipts.some((row) => invoiceNamedBy(row) === invoiceId)) return false
  return workspaceTold(store, ports, workspace, {
    kind: DASHBOARD_NOTICE_KINDS.INVOICE_PAID,
    mark: invoiceId,
    values: { [DASHBOARD_NOTICE_KEYS.INVOICE_ID]: invoiceId },
  })
}

const refundTold: DashboardReminderTold = async (store, ports, reminder) => {
  const workspace = await workspaceOf(store, reminder.workspaceId)
  if (!workspace) return false
  const { interval, cancelsAt, name } = workspace.plan
  return workspaceTold(store, ports, workspace, {
    kind: DASHBOARD_NOTICE_KINDS.PAYMENT_REFUNDED,
    mark: reminder.id,
    values: {
      ...reminder.values,
      [DASHBOARD_NOTICE_SLOTS.STATE]: interval && !cancelsAt ? dashboardNoticeGoesOn(name) : '',
    },
  })
}

export const reminderTellers: Partial<Record<DashboardNoticeKind, DashboardReminderTold>> = {
  [DASHBOARD_NOTICE_KINDS.RENEWAL_AHEAD]: renewalTold,
  [DASHBOARD_NOTICE_KINDS.PLAN_ENDING]: endingTold,
  [DASHBOARD_NOTICE_KINDS.BILL_AHEAD]: billAheadTold,
  [DASHBOARD_NOTICE_KINDS.PAYMENT_OPEN]: openPaymentTold,
  [DASHBOARD_NOTICE_KINDS.CARD_EXPIRING]: cardTold,
  [DASHBOARD_NOTICE_KINDS.INVOICE_PAID]: invoiceTold,
  [DASHBOARD_NOTICE_KINDS.PAYMENT_REFUNDED]: refundTold,
}

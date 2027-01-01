import { APP_PATHS } from '#api/constants/app-paths'
import { moneyText } from '#api/constants/currency'
import { DASHBOARD_LOG_SCOPE, DASHBOARD_WORKSPACE_PARAM } from '#api/constants/dashboard'
import { DASHBOARD_UNPAID_PLAN } from '#api/constants/dashboard-defaults'
import {
  DASHBOARD_BILLING_NOTICES,
  DASHBOARD_NOTICE_BILL_AHEAD_MS,
  DASHBOARD_NOTICE_BILL_LEAST_CENTS,
  DASHBOARD_NOTICE_CANCEL_FREE,
  DASHBOARD_NOTICE_CANCEL_LOCKED,
  DASHBOARD_NOTICE_CARD_AHEAD_MS,
  DASHBOARD_NOTICE_CARD_KINDS,
  DASHBOARD_NOTICE_DATED,
  DASHBOARD_NOTICE_DATE_LOCALE,
  DASHBOARD_NOTICE_DAY_MS,
  DASHBOARD_NOTICE_END_COMES,
  DASHBOARD_NOTICE_ENDED_FREE,
  DASHBOARD_NOTICE_ENDED_LOCKED,
  DASHBOARD_NOTICE_ENDED_OWES,
  DASHBOARD_NOTICE_ENDING_AHEAD_MS,
  DASHBOARD_NOTICE_ENDING_GAP_MS,
  DASHBOARD_NOTICE_EXTRAS,
  DASHBOARD_NOTICE_HOLD_FREE,
  DASHBOARD_NOTICE_HOLD_LOCKED,
  DASHBOARD_NOTICE_KEYS,
  DASHBOARD_NOTICE_KINDS,
  DASHBOARD_NOTICE_MARK_JOIN,
  DASHBOARD_NOTICE_MONTH_FORMAT,
  DASHBOARD_NOTICE_NEW_LIMITS,
  DASHBOARD_NOTICE_OPEN_AFTER_MS,
  DASHBOARD_NOTICE_OWES_ENDED,
  DASHBOARD_NOTICE_OWES_PAID,
  DASHBOARD_NOTICE_PAID_KINDS,
  DASHBOARD_NOTICE_PAYMENT_SOON,
  DASHBOARD_NOTICE_PERIODS,
  DASHBOARD_NOTICE_RECEIPT_KINDS,
  DASHBOARD_NOTICE_RENEWAL_AHEAD_MS,
  DASHBOARD_NOTICE_RENEWS,
  DASHBOARD_NOTICE_SETTLED_ENDED,
  DASHBOARD_NOTICE_SETTLED_PAID,
  DASHBOARD_NOTICE_SLOTS,
  DASHBOARD_NOTICE_SOON_MS,
  DASHBOARD_NOTICE_TABS,
  DASHBOARD_NOTICE_TAX_LATER,
  DASHBOARD_NOTICE_UNPAID_KINDS,
  dashboardNoticeCard,
  dashboardNoticeCosts,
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
import { createLog } from '#api/lib/log'
import type {
  DashboardBillingCardChange,
  DashboardBillingChange,
  DashboardBillingInvoice,
  DashboardBillingInvoices,
  DashboardBillingRefund,
  DashboardMemberRow,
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
import type { DashboardNoticeKind, DashboardReminderTold } from '#api/types/types/dashboard-notices'

const log = createLog(DASHBOARD_LOG_SCOPE)

const monthOf = (at: number): string =>
  new Intl.DateTimeFormat(DASHBOARD_NOTICE_DATE_LOCALE, DASHBOARD_NOTICE_MONTH_FORMAT).format(at)

const noticeOwnerOf = async (
  store: DashboardStore,
  workspaceId: string,
): Promise<DashboardMemberRow | undefined> =>
  (await noticeTeamOf(store, workspaceId)).find(
    (member) => member.role === DASHBOARD_MEMBER_ROLES.OWNER,
  )

const workspaceTold = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspace: DashboardWorkspaceRow,
  { kind, mark, values, tab = DASHBOARD_NOTICE_TABS.BILLING }: DashboardBillingLetter,
): Promise<boolean> => {
  const owner = await noticeOwnerOf(store, workspace.id)
  const queued = await noticed(store, ports, {
    workspaceId: workspace.id,
    kind,
    mark,
    to: [owner?.email, workspace.billingEmail],
    values: {
      [DASHBOARD_NOTICE_SLOTS.WORKSPACE]: workspace.name,
      [DASHBOARD_NOTICE_SLOTS.LINK]: noticeLink(ports, workspace.id, tab),
      ...values,
    },
  })
  return queued > 0
}

export const invoiceValues = (
  invoice: DashboardBillingInvoice,
  now: number,
): Record<string, string> => {
  const { number, product, currency, charged, nextTryAt, link } = invoice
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
    [DASHBOARD_NOTICE_SLOTS.TOTAL]: moneyText(invoice.totalCents, currency),
  }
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
  const paid = isPaid
    ? dashboardNoticePaidUntil(noticeDate(paidUntil))
    : DASHBOARD_NOTICE_PAYMENT_SOON
  return workspace.plan.id === id ? paid : `${paid} ${DASHBOARD_NOTICE_NEW_LIMITS}`
}

const isLocked = (planId: string): boolean => planId === DASHBOARD_UNPAID_PLAN.id

const holdOf = ({ id }: DashboardPlanRow): string =>
  isLocked(id) ? DASHBOARD_NOTICE_HOLD_LOCKED : DASHBOARD_NOTICE_HOLD_FREE

const owesOf = ({ interval }: DashboardPlanRow): string =>
  interval ? DASHBOARD_NOTICE_OWES_PAID : DASHBOARD_NOTICE_OWES_ENDED

const unpaidOf = (plan: DashboardPlanRow): string => (plan.held ? holdOf(plan) : owesOf(plan))

const endsIn = (planId: string): string =>
  isLocked(planId) ? DASHBOARD_NOTICE_CANCEL_LOCKED : DASHBOARD_NOTICE_CANCEL_FREE

const stateOf = (
  kind: DashboardNoticeKind,
  outcome: DashboardBillingOutcome,
  now: number,
): string => {
  const { plan, falls } = outcome
  if (kind === DASHBOARD_NOTICE_KINDS.PLAN_KEPT) return turnOf(plan)
  if (kind === DASHBOARD_NOTICE_KINDS.PLAN_CHANGED) return changedOf(outcome, now)
  if (kind === DASHBOARD_NOTICE_KINDS.PLAN_CANCELLED) return endsIn(falls)
  if (kind === DASHBOARD_NOTICE_KINDS.EXTRA_PAID) {
    return plan.interval ? DASHBOARD_NOTICE_SETTLED_PAID : DASHBOARD_NOTICE_SETTLED_ENDED
  }
  if (DASHBOARD_NOTICE_UNPAID_KINDS.includes(kind)) return unpaidOf(plan)
  const ended = isLocked(falls) ? DASHBOARD_NOTICE_ENDED_LOCKED : DASHBOARD_NOTICE_ENDED_FREE
  return plan.owes ? `${ended} ${DASHBOARD_NOTICE_ENDED_OWES}` : ended
}

const unpaidWhatOf = ({ held }: DashboardPlanRow): string => {
  const plan = held ? dashboardPlanOffer(held) : null
  return plan ? dashboardNoticePlan(plan.name) : DASHBOARD_NOTICE_EXTRAS
}

const kindOf = (
  { event, change: { invoices } }: DashboardBillingOutcome,
  opened: boolean,
): DashboardNoticeKind | null => {
  if (opened) return DASHBOARD_NOTICE_KINDS.WORKSPACE_READY
  const kind = event ? DASHBOARD_BILLING_NOTICES[event] : null
  const isUnpaid = kind === null || DASHBOARD_NOTICE_UNPAID_KINDS.includes(kind)
  return invoices?.confirm && isUnpaid ? DASHBOARD_NOTICE_KINDS.PAYMENT_CONFIRM : kind
}

const invoiceIdOf = (
  kind: DashboardNoticeKind,
  invoices: DashboardBillingInvoices | undefined,
): string | null => {
  if (!invoices) return null
  if (DASHBOARD_NOTICE_PAID_KINDS.includes(kind)) return invoices.plan
  if (DASHBOARD_NOTICE_UNPAID_KINDS.includes(kind)) return invoices.unpaid
  return kind === DASHBOARD_NOTICE_KINDS.EXTRA_PAID ? (invoices.told ?? invoices.extras) : null
}

const markOf = (plan: DashboardPlanRow, day: number): string =>
  [plan.id, plan.interval ?? '', plan.paidUntil ?? '', plan.cancelsAt ?? '', day].join(
    DASHBOARD_NOTICE_MARK_JOIN,
  )

const billingNotices = async (
  store: DashboardStore,
  ports: DashboardPorts,
  outcome: DashboardBillingOutcome,
  opened: boolean,
): Promise<void> => {
  const kind = kindOf(outcome, opened)
  if (!kind || !ports.mail || !ports.appUrl) return
  const { workspace, plan, change } = outcome
  const until = plan.cancelsAt ?? plan.paidUntil ?? null
  if (DASHBOARD_NOTICE_DATED.includes(kind) && until === null) return
  const now = ports.now()
  const day = Math.floor(now / DASHBOARD_NOTICE_DAY_MS)
  const invoiceId = invoiceIdOf(kind, change.invoices)
  const confirms = kind === DASHBOARD_NOTICE_KINDS.PAYMENT_CONFIRM
  await workspaceTold(store, ports, workspace, {
    kind,
    mark: confirms && invoiceId ? invoiceId : markOf(plan, day),
    values: {
      [DASHBOARD_NOTICE_SLOTS.PLAN]: outcome.about,
      [DASHBOARD_NOTICE_SLOTS.PERIOD]:
        DASHBOARD_NOTICE_PERIODS[plan.interval ?? DASHBOARD_BILLING_INTERVALS.MONTH],
      [DASHBOARD_NOTICE_SLOTS.DATE]: until === null ? '' : noticeDate(until),
      [DASHBOARD_NOTICE_SLOTS.STATE]: stateOf(kind, outcome, now),
      [DASHBOARD_NOTICE_SLOTS.TEAM]: dashboardNoticeTeam(outcome.removed.length),
      ...(confirms ? { [DASHBOARD_NOTICE_SLOTS.WHAT]: unpaidWhatOf(plan) } : {}),
      ...(invoiceId ? { [DASHBOARD_NOTICE_KEYS.INVOICE_ID]: invoiceId } : {}),
      ...(opened
        ? {
            [DASHBOARD_NOTICE_SLOTS.LINK]: `${ports.appUrl}${APP_PATHS.DASHBOARD}?${DASHBOARD_WORKSPACE_PARAM}=${workspace.id}`,
          }
        : {}),
    },
  })
  if (kind !== DASHBOARD_NOTICE_KINDS.PLAN_ENDED) return
  const owner = await noticeOwnerOf(store, workspace.id)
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

const remindersOf = (
  outcome: DashboardBillingOutcome,
  opened: boolean,
  now: number,
): DashboardReminderDraft[] => {
  const { workspace, plan, change } = outcome
  const { id } = workspace
  const kind = kindOf(outcome, opened)
  const day = Math.floor(now / DASHBOARD_NOTICE_DAY_MS)
  const renewsAt = yearlyRenewalOf(plan)
  const { cancelsAt } = plan
  const billsAt = plan.interval ? change.billsAt : null
  const unpaid = plan.held || plan.owes ? change.invoices?.unpaid : null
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
      ? DASHBOARD_NOTICE_OPEN_AFTER_MS.map((after) => ({
          workspaceId: id,
          kind: PAYMENT_OPEN,
          mark: [unpaid, after].join(DASHBOARD_NOTICE_MARK_JOIN),
          dueAt: now + after,
          values: { [DASHBOARD_NOTICE_KEYS.INVOICE_ID]: unpaid },
        }))
      : []),
    ...(kind && plan.subscriptionId && DASHBOARD_NOTICE_CARD_KINDS.includes(kind)
      ? [cardLook(id, [plan.subscriptionId, day].join(DASHBOARD_NOTICE_MARK_JOIN), now)]
      : []),
  ].filter(({ dueAt }) => dueAt > now)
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
    await remindersKept(store, ports, remindersOf(outcome, opened, ports.now()))
  } catch (error) {
    log.error('billing_reminder_failed', { workspaceId: outcome.workspace.id, error })
  }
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
  try {
    if (!(await workspaceOf(store, workspaceId))) return
    await remindersKept(store, ports, [
      {
        workspaceId,
        kind: DASHBOARD_NOTICE_KINDS.INVOICE_PAID,
        mark: invoiceId,
        dueAt: ports.now() + DASHBOARD_NOTICE_SOON_MS,
        values: { [DASHBOARD_NOTICE_KEYS.INVOICE_ID]: invoiceId },
      },
    ])
  } catch (error) {
    log.error('invoice_notice_failed', { workspaceId, error })
  }
}

export const cardNoticed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  { id, workspaceId }: DashboardBillingCardChange,
): Promise<void> => {
  try {
    if (!(await workspaceOf(store, workspaceId))) return
    await remindersKept(store, ports, [cardLook(workspaceId, id, ports.now())])
  } catch (error) {
    log.error('card_notice_failed', { workspaceId, error })
  }
}

export const refundNoticed = async (
  store: DashboardStore,
  ports: DashboardPorts,
  { id, workspaceId, invoiceId, cents, currency }: DashboardBillingRefund,
): Promise<boolean> => {
  try {
    const workspace = await workspaceOf(store, workspaceId)
    if (!workspace) return false
    return await workspaceTold(store, ports, workspace, {
      kind: DASHBOARD_NOTICE_KINDS.PAYMENT_REFUNDED,
      mark: id,
      values: {
        [DASHBOARD_NOTICE_SLOTS.REFUND]: moneyText(cents, currency),
        ...(invoiceId ? { [DASHBOARD_NOTICE_KEYS.INVOICE_ID]: invoiceId } : {}),
      },
    })
  } catch (error) {
    log.error('refund_notice_failed', { workspaceId, error })
    return false
  }
}

const momentOf = ({ values }: DashboardNoticeRow): number =>
  Number(values[DASHBOARD_NOTICE_KEYS.AT])

const invoiceNamedBy = ({ values }: DashboardNoticeRow): string =>
  values[DASHBOARD_NOTICE_KEYS.INVOICE_ID] ?? ''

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
      [DASHBOARD_NOTICE_SLOTS.AMOUNT]: dashboardNoticeCosts(
        paid.name,
        interval,
        dashboardNoticeMoney(dashboardPlanPriceCents(paid, interval)),
      ),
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
  if (!invoice?.extras || invoice.dueCents < DASHBOARD_NOTICE_BILL_LEAST_CENTS) return false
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
      [DASHBOARD_NOTICE_SLOTS.NEXT]: plan.held ? DASHBOARD_NOTICE_END_COMES : '',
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
  const [workspace, rows] = await Promise.all([
    workspaceOf(store, workspaceId),
    store.rows(DASHBOARD_COLLECTIONS.NOTICES, {
      workspaceId,
      limit: Number.MAX_SAFE_INTEGER,
      offset: 0,
    }),
  ])
  const isTold = rows.some(
    (row) =>
      row.to !== '' &&
      DASHBOARD_NOTICE_RECEIPT_KINDS.includes(row.kind) &&
      invoiceNamedBy(row) === invoiceId,
  )
  if (!workspace || isTold) return false
  return workspaceTold(store, ports, workspace, {
    kind: DASHBOARD_NOTICE_KINDS.INVOICE_PAID,
    mark: invoiceId,
    values: { [DASHBOARD_NOTICE_KEYS.INVOICE_ID]: invoiceId },
  })
}

export const reminderTellers: Partial<Record<DashboardNoticeKind, DashboardReminderTold>> = {
  [DASHBOARD_NOTICE_KINDS.RENEWAL_AHEAD]: renewalTold,
  [DASHBOARD_NOTICE_KINDS.PLAN_ENDING]: endingTold,
  [DASHBOARD_NOTICE_KINDS.BILL_AHEAD]: billAheadTold,
  [DASHBOARD_NOTICE_KINDS.PAYMENT_OPEN]: openPaymentTold,
  [DASHBOARD_NOTICE_KINDS.CARD_EXPIRING]: cardTold,
  [DASHBOARD_NOTICE_KINDS.INVOICE_PAID]: invoiceTold,
}

import { ADMIN_LOG_SCOPE } from '#api/constants/admin'
import {
  ADMIN_BILLING_ASK,
  ADMIN_BILLING_EXPAND,
  ADMIN_USAGE_REPORTS_MAX,
} from '#api/constants/admin-billing'
import {
  ADMIN_ERROR_CODES,
  ADMIN_UNKNOWN,
  ADMIN_USAGE_STATES,
  ADMIN_WORKSPACE_FIELDS,
} from '#api/constants/admin-contract'
import { ADMIN_DATA_LOG_EVENTS, ADMIN_SQL } from '#api/constants/admin-data'
import {
  DASHBOARD_EXTRA_COST_USAGE,
  DASHBOARD_EXTRA_USAGE,
  DASHBOARD_PLANS,
  dashboardExtraCostCents,
  dashboardPlanOffer,
  dashboardPlanPriceCents,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS } from '#api/constants/dashboard-sets'
import {
  STRIPE_INVOICE_STATUSES,
  STRIPE_LIST_MAX,
  STRIPE_PARTLY_REFUNDED,
  STRIPE_REFUNDED,
} from '#api/constants/stripe'
import {
  adminField,
  adminIso,
  adminJson,
  adminNumber,
  adminNumberOrNull,
  adminRow,
  adminRows,
  adminText,
  adminWhere,
} from '#api/lib/admin/reads'
import { AdminRefusal, adminMissing } from '#api/lib/admin/refusal'
import { adminUsedOf } from '#api/lib/admin/workspaces'
import {
  customerHeld,
  stripeCancelsAt,
  stripeClientOf,
  stripeIdOf,
  stripeInvoiceLabel,
  stripeInvoiceTotal,
  stripeItemsOf,
  stripeTime,
} from '#api/lib/dashboard/stripe-read'
import { createLog } from '#api/lib/log'
import type { AdminBillingPort, AdminEnv } from '#api/types/interfaces/admin'
import type {
  AdminBillingCustomer,
  AdminBillingOrder,
  AdminBillingSubscription,
  AdminBillingTotal,
  AdminBillingUsage,
  AdminWorkspaceBillingBody,
} from '#api/types/interfaces/admin-contract'
import type {
  AdminUsageReportRecord,
  AdminWorkspaceRecord,
} from '#api/types/interfaces/admin-data'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'
import type { AdminUsageState } from '#api/types/types/admin-contract'
import type {
  StripeCharge,
  StripeCustomer,
  StripeInvoice,
  StripeSubscription,
} from '#api/types/types/stripe'

const log = createLog(ADMIN_LOG_SCOPE)

export const adminStripeOf = (env: AdminEnv): AdminBillingPort | null => {
  const secretKey = (env.STRIPE_SECRET_KEY ?? '').trim()
  if (!secretKey) return null
  return {
    read: async (customer) => {
      const client = await stripeClientOf(secretKey)
      const listed = { customer, limit: STRIPE_LIST_MAX }
      const [held, subscriptions, invoices, charges] = await Promise.all([
        client.customers.retrieve(customer, {}, ADMIN_BILLING_ASK),
        client.subscriptions.list({ ...listed, status: 'all' }, ADMIN_BILLING_ASK),
        client.invoices.list({ ...listed, expand: ADMIN_BILLING_EXPAND }, ADMIN_BILLING_ASK),
        client.charges.list(listed, ADMIN_BILLING_ASK),
      ])
      return {
        customer: held.deleted ? null : held,
        subscriptions: subscriptions.data,
        invoices: invoices.data,
        charges: charges.data,
        more: invoices.has_more,
      }
    },
    mailTo: async (customer, email) => {
      const client = await stripeClientOf(secretKey)
      const held = await customerHeld(client, customer)
      if (!held || held.email === email) return
      await client.customers.update(customer, { email }, ADMIN_BILLING_ASK)
    },
  }
}

const timeOf = (seconds: number | null | undefined): string | null =>
  seconds ? adminIso(stripeTime(seconds)) : null

const refundsOf = (charges: StripeCharge[]): Map<string, number> => {
  const refunds = new Map<string, number>()
  for (const { payment_intent, amount_refunded } of charges) {
    const id = stripeIdOf(payment_intent)
    if (id) refunds.set(id, (refunds.get(id) ?? 0) + amount_refunded)
  }
  return refunds
}

const statusOf = (invoice: StripeInvoice, refundedCents: number): string => {
  if (refundedCents === 0) return invoice.status ?? ADMIN_UNKNOWN
  return refundedCents < stripeInvoiceTotal(invoice) ? STRIPE_PARTLY_REFUNDED : STRIPE_REFUNDED
}

const orderOf = (invoice: StripeInvoice, refunds: Map<string, number>): AdminBillingOrder => {
  const refundedCents = (invoice.payments?.data ?? []).reduce(
    (sum, { payment }) => sum + (refunds.get(stripeIdOf(payment.payment_intent)) ?? 0),
    0,
  )
  return {
    id: invoice.id,
    at: adminIso(stripeTime(invoice.created)),
    number: invoice.number,
    product: stripeInvoiceLabel(invoice) || null,
    reason: invoice.billing_reason,
    status: statusOf(invoice, refundedCents),
    paid: invoice.status === STRIPE_INVOICE_STATUSES.PAID,
    currency: invoice.currency,
    totalCents: stripeInvoiceTotal(invoice),
    refundedCents,
  }
}

const subscriptionOf = (subscription: StripeSubscription): AdminBillingSubscription => {
  const items = stripeItemsOf(subscription)
  const plan = items?.plan ?? subscription.items.data[0]
  const cancelsAt = plan ? stripeCancelsAt(subscription, plan) : null
  const { cancellation_details: details } = subscription
  return {
    id: subscription.id,
    product: items ? DASHBOARD_PLANS[items.choice.planId].name : null,
    status: subscription.status,
    amountCents: plan?.price.unit_amount ?? 0,
    currency: subscription.currency,
    interval: plan?.price.recurring?.interval ?? null,
    startedAt: timeOf(subscription.start_date),
    periodStart: timeOf(plan?.current_period_start),
    periodEnd: timeOf(plan?.current_period_end),
    canceledAt: timeOf(subscription.canceled_at),
    endsAt: cancelsAt === null ? null : adminIso(cancelsAt),
    endedAt: timeOf(subscription.ended_at),
    cancelReason: details?.feedback ?? details?.reason ?? null,
  }
}

const customerOf = (customer: StripeCustomer): AdminBillingCustomer => ({
  id: customer.id,
  email: customer.email,
  name: customer.name ?? null,
  country: customer.address?.country ?? null,
  createdAt: timeOf(customer.created),
})

const totalsOf = (orders: AdminBillingOrder[]): AdminBillingTotal[] => {
  const totals = new Map<string, AdminBillingTotal>()
  for (const { paid, currency, totalCents, refundedCents } of orders) {
    if (!paid || totalCents <= 0) continue
    const held = totals.get(currency) ?? { currency, paidCents: 0, refundedCents: 0, orders: 0 }
    totals.set(currency, {
      ...held,
      paidCents: held.paidCents + totalCents,
      refundedCents: held.refundedCents + refundedCents,
      orders: held.orders + 1,
    })
  }
  return [...totals.values()]
}

const usageStateOf = (data: unknown): AdminUsageState => {
  if (adminField(data, 'lost') === true) return ADMIN_USAGE_STATES.LOST
  return adminNumberOrNull(adminField(data, 'dueAt')) === null
    ? ADMIN_USAGE_STATES.REPORTED
    : ADMIN_USAGE_STATES.WAITING
}

const usageOf = (record: AdminUsageReportRecord): AdminBillingUsage => {
  const data = adminJson(record.data)
  return {
    id: record.id,
    at: adminIso(record.createdAt),
    emails: adminNumber(adminField(data, 'count')),
    state: usageStateOf(data),
  }
}

const workspaceRecordOf = (
  db: DashboardSqlDatabase,
  id: string,
): Promise<AdminWorkspaceRecord | null> => {
  const one = adminWhere([{ sql: ADMIN_SQL.WORKSPACE_ID, values: [id, id] }])
  return adminRow<AdminWorkspaceRecord>(db, `${ADMIN_SQL.WORKSPACES}${one.sql}`, one.values)
}

const unreachable = (id: string, error: unknown): void =>
  log.warn(ADMIN_DATA_LOG_EVENTS.BILLING_UNREACHABLE, {
    id,
    error: error instanceof Error ? error.message : String(error),
  })

export const adminBillingMailed = async (
  db: DashboardSqlDatabase,
  billing: AdminBillingPort,
  id: string,
  email: string,
): Promise<void> => {
  const record = await workspaceRecordOf(db, id)
  const customerId = record ? adminText(adminField(adminJson(record.data), 'customerId')) : ''
  if (!customerId) return
  try {
    await billing.mailTo(customerId, email)
  } catch (error) {
    unreachable(id, error)
    throw new AdminRefusal(
      ADMIN_ERROR_CODES.ADMIN_BILLING_UNREACHABLE,
      ADMIN_WORKSPACE_FIELDS.BILLING_EMAIL,
    )
  }
}

export const adminWorkspaceBilling = async (
  db: DashboardSqlDatabase,
  billing: AdminBillingPort | null,
  id: string,
  now: number,
): Promise<AdminWorkspaceBillingBody> => {
  const [record, reports] = await Promise.all([
    workspaceRecordOf(db, id),
    adminRows<AdminUsageReportRecord>(db, ADMIN_SQL.USAGE_REPORTS, [id, ADMIN_USAGE_REPORTS_MAX]),
  ])
  if (!record) throw adminMissing()
  const data = adminJson(record.data)
  const plan = adminField(data, 'plan')
  const offer = dashboardPlanOffer(adminText(adminField(plan, 'id')))
  const interval =
    adminField(plan, 'interval') === DASHBOARD_BILLING_INTERVALS.YEAR
      ? DASHBOARD_BILLING_INTERVALS.YEAR
      : DASHBOARD_BILLING_INTERVALS.MONTH
  const known: AdminWorkspaceBillingBody = {
    connected: Boolean(billing),
    reachable: true,
    priceCents: offer ? dashboardPlanPriceCents(offer, interval) : null,
    extraEmailCents: offer?.extraEmailCents ?? null,
    extra: {
      emails: adminUsedOf(data, DASHBOARD_EXTRA_USAGE, now),
      cents: dashboardExtraCostCents(adminUsedOf(data, DASHBOARD_EXTRA_COST_USAGE, now)),
      limit: adminNumberOrNull(adminField(data, 'extraLimit')),
    },
    customer: null,
    subscriptions: [],
    orders: [],
    ordersMore: false,
    totals: [],
    usage: reports.map(usageOf),
  }
  const customerId = adminText(adminField(data, 'customerId'))
  if (!billing || !customerId) return known
  try {
    const { customer, subscriptions, invoices, charges, more } = await billing.read(customerId)
    const refunds = refundsOf(charges)
    const orders = invoices.map((invoice) => orderOf(invoice, refunds))
    return {
      ...known,
      customer: customer && customerOf(customer),
      subscriptions: subscriptions.map(subscriptionOf),
      orders,
      ordersMore: more,
      totals: totalsOf(orders),
    }
  } catch (error) {
    unreachable(id, error)
    return { ...known, reachable: false }
  }
}

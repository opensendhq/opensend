import {
  ADMIN_POLAR_ACCEPT_HEADER,
  ADMIN_POLAR_AUTHORIZATION_HEADER,
  ADMIN_POLAR_BEARER,
  ADMIN_POLAR_FIRST_PAGE,
  ADMIN_POLAR_HOSTS,
  ADMIN_POLAR_JSON,
  ADMIN_POLAR_LIST_MAX,
  ADMIN_POLAR_MISSING_STATUS,
  ADMIN_POLAR_ORDER_SORTING,
  ADMIN_POLAR_PAID_STATUSES,
  ADMIN_POLAR_PARAMS,
  ADMIN_POLAR_SANDBOX_SERVER,
  ADMIN_POLAR_TIMEOUT_MS,
  ADMIN_USAGE_REPORTS_MAX,
} from '#api/constants/admin-billing'
import { POLAR_API_VERSION, POLAR_VERSION_HEADER } from '#api/constants/polar'
import { ADMIN_UNKNOWN } from '#api/constants/admin-contract'
import { ADMIN_LOG_SCOPE } from '#api/constants/admin'
import { ADMIN_DATA_LOG_EVENTS, ADMIN_SQL } from '#api/constants/admin-data'
import { dashboardPlanOffer } from '#api/constants/dashboard-plans'
import { DASHBOARD_BILLING_INTERVALS } from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { POLAR_API_PATHS } from '#api/constants/vendor-paths'
import {
  adminField,
  adminIso,
  adminJson,
  adminNumber,
  adminNumberOrNull,
  adminRow,
  adminRows,
  adminText,
  adminTextOrNull,
  adminWhere,
} from '#api/lib/admin/reads'
import { adminMissing } from '#api/lib/admin/refusal'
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

const log = createLog(ADMIN_LOG_SCOPE)

export const adminPolarOf = (env: AdminEnv): AdminBillingPort | null => {
  const token = (env.POLAR_ACCESS_TOKEN ?? '').trim()
  if (!token) return null
  const base =
    (env.POLAR_SERVER ?? '').trim() === ADMIN_POLAR_SANDBOX_SERVER
      ? ADMIN_POLAR_HOSTS.SANDBOX
      : ADMIN_POLAR_HOSTS.PRODUCTION

  const read = async (path: string, query: URLSearchParams | null): Promise<unknown> => {
    const answer = await fetch(`${base}${path}${query ? `?${query}` : ''}`, {
      headers: {
        [ADMIN_POLAR_AUTHORIZATION_HEADER]: `${ADMIN_POLAR_BEARER}${token}`,
        [ADMIN_POLAR_ACCEPT_HEADER]: ADMIN_POLAR_JSON,
        [POLAR_VERSION_HEADER]: POLAR_API_VERSION,
      },
      signal: AbortSignal.timeout(ADMIN_POLAR_TIMEOUT_MS),
    })
    if (answer.status === ADMIN_POLAR_MISSING_STATUS) return null
    if (!answer.ok) throw new Error(`Polar answered ${answer.status}.`)
    return answer.json()
  }

  const listed = (workspaceId: string, sorting: string | null): URLSearchParams => {
    const query = new URLSearchParams({
      [ADMIN_POLAR_PARAMS.EXTERNAL_CUSTOMER_ID]: workspaceId,
      [ADMIN_POLAR_PARAMS.PAGE]: ADMIN_POLAR_FIRST_PAGE,
      [ADMIN_POLAR_PARAMS.LIMIT]: String(ADMIN_POLAR_LIST_MAX),
    })
    if (sorting) query.set(ADMIN_POLAR_PARAMS.SORTING, sorting)
    return query
  }

  return {
    orders: (workspaceId) =>
      read(POLAR_API_PATHS.ORDERS, listed(workspaceId, ADMIN_POLAR_ORDER_SORTING)),
    subscriptions: (workspaceId) => read(POLAR_API_PATHS.SUBSCRIPTIONS, listed(workspaceId, null)),
    customer: (workspaceId) =>
      read(fillPath(POLAR_API_PATHS.CUSTOMER_EXTERNAL, { id: workspaceId }), null),
  }
}

const itemsOf = (answer: unknown): unknown[] => {
  const items = adminField(answer, 'items')
  return Array.isArray(items) ? items : []
}

const timeOf = (value: unknown): string | null => {
  const text = adminText(value)
  const at = Date.parse(text)
  return text && Number.isFinite(at) ? adminIso(at) : null
}

const centsOf = (value: unknown): number => Math.round(adminNumber(value))

const currencyOf = (node: unknown): string =>
  (adminText(adminField(node, 'currency')) || ADMIN_UNKNOWN).toLowerCase()

const orderOf = (node: unknown): AdminBillingOrder[] => {
  const id = adminTextOrNull(adminField(node, 'id'))
  if (!id) return []
  return [
    {
      id,
      at: timeOf(adminField(node, 'created_at')) ?? adminIso(0),
      number: adminTextOrNull(adminField(node, 'invoice_number')),
      product: adminTextOrNull(adminField(adminField(node, 'product'), 'name')),
      reason: adminTextOrNull(adminField(node, 'billing_reason')),
      status: adminText(adminField(node, 'status')) || ADMIN_UNKNOWN,
      paid: adminField(node, 'paid') === true,
      currency: currencyOf(node),
      totalCents: centsOf(adminField(node, 'total_amount')),
      taxCents: centsOf(adminField(node, 'tax_amount')),
      refundedCents: centsOf(adminField(node, 'refunded_amount')),
    },
  ]
}

const subscriptionOf = (node: unknown): AdminBillingSubscription[] => {
  const id = adminTextOrNull(adminField(node, 'id'))
  if (!id) return []
  return [
    {
      id,
      product: adminTextOrNull(adminField(adminField(node, 'product'), 'name')),
      status: adminText(adminField(node, 'status')) || ADMIN_UNKNOWN,
      amountCents: centsOf(adminField(node, 'amount')),
      currency: currencyOf(node),
      interval: adminTextOrNull(adminField(node, 'recurring_interval')),
      startedAt: timeOf(adminField(node, 'started_at')),
      periodStart: timeOf(adminField(node, 'current_period_start')),
      periodEnd: timeOf(adminField(node, 'current_period_end')),
      cancelAtPeriodEnd: adminField(node, 'cancel_at_period_end') === true,
      canceledAt: timeOf(adminField(node, 'canceled_at')),
      endsAt: timeOf(adminField(node, 'ends_at')),
      endedAt: timeOf(adminField(node, 'ended_at')),
      cancelReason: adminTextOrNull(adminField(node, 'customer_cancellation_reason')),
    },
  ]
}

const customerOf = (node: unknown): AdminBillingCustomer | null => {
  const id = adminTextOrNull(adminField(node, 'id'))
  if (!id) return null
  return {
    id,
    email: adminTextOrNull(adminField(node, 'email')),
    name: adminTextOrNull(adminField(node, 'name')),
    country: adminTextOrNull(adminField(adminField(node, 'billing_address'), 'country')),
    createdAt: timeOf(adminField(node, 'created_at')),
  }
}

const totalsOf = (orders: AdminBillingOrder[]): AdminBillingTotal[] => {
  const totals = new Map<string, AdminBillingTotal>()
  for (const order of orders) {
    if (!order.paid && !ADMIN_POLAR_PAID_STATUSES.includes(order.status)) continue
    const held = totals.get(order.currency) ?? {
      currency: order.currency,
      paidCents: 0,
      refundedCents: 0,
      orders: 0,
    }
    totals.set(order.currency, {
      ...held,
      paidCents: held.paidCents + order.totalCents,
      refundedCents: held.refundedCents + order.refundedCents,
      orders: held.orders + 1,
    })
  }
  return [...totals.values()]
}

const usageOf = (record: AdminUsageReportRecord): AdminBillingUsage => {
  const data = adminJson(record.data)
  return {
    id: record.id,
    at: adminIso(adminNumber(record.createdAt)),
    limitId: adminText(adminField(data, 'limitId')) || ADMIN_UNKNOWN,
    units: adminNumber(adminField(data, 'units')),
    reported: adminNumberOrNull(adminField(data, 'dueAt')) === null,
  }
}

const byStart = (left: AdminBillingSubscription, right: AdminBillingSubscription): number =>
  (right.startedAt ?? '').localeCompare(left.startedAt ?? '')

export const adminWorkspaceBilling = async (
  db: DashboardSqlDatabase,
  billing: AdminBillingPort | null,
  id: string,
): Promise<AdminWorkspaceBillingBody> => {
  const one = adminWhere([{ sql: ADMIN_SQL.WORKSPACE_ID, values: [id, id] }])
  const record = await adminRow<AdminWorkspaceRecord>(
    db,
    `${ADMIN_SQL.WORKSPACES}${one.sql}`,
    one.values,
  )
  if (!record) throw adminMissing()
  const plan = adminField(adminJson(record.data), 'plan')
  const offer = dashboardPlanOffer(adminText(adminField(plan, 'id')))
  const yearly = adminField(plan, 'interval') === DASHBOARD_BILLING_INTERVALS.YEAR
  const reports = await adminRows<AdminUsageReportRecord>(db, ADMIN_SQL.USAGE_REPORTS, [
    id,
    ADMIN_USAGE_REPORTS_MAX,
  ])
  const known: AdminWorkspaceBillingBody = {
    connected: Boolean(billing),
    reachable: true,
    priceCents: offer ? (yearly ? offer.yearlyPriceCents : offer.priceCents) : null,
    extraEmailCents: offer?.extraEmailCents ?? null,
    customer: null,
    subscriptions: [],
    orders: [],
    ordersTotal: 0,
    ordersShown: 0,
    totals: [],
    usage: reports.map(usageOf),
  }
  if (!billing) return known
  try {
    const [orders, subscriptions, customer] = await Promise.all([
      billing.orders(id),
      billing.subscriptions(id),
      billing.customer(id),
    ])
    const orderList = itemsOf(orders).flatMap(orderOf)
    return {
      ...known,
      customer: customerOf(customer),
      subscriptions: itemsOf(subscriptions).flatMap(subscriptionOf).toSorted(byStart),
      orders: orderList,
      ordersTotal: Math.max(
        adminNumber(adminField(adminField(orders, 'pagination'), 'total_count')),
        orderList.length,
      ),
      ordersShown: orderList.length,
      totals: totalsOf(orderList),
    }
  } catch (error) {
    log.warn(ADMIN_DATA_LOG_EVENTS.BILLING_UNREACHABLE, {
      id,
      error: error instanceof Error ? error.message : String(error),
    })
    return { ...known, reachable: false }
  }
}

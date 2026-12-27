import {
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_MEMBER_STATUSES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_PLAN_IDS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import type {
  DashboardBillingChange,
  DashboardContext,
  DashboardMemberRow,
  DashboardPlan,
  DashboardPlanNext,
  DashboardPlanOffer,
  DashboardPlanRow,
  DashboardStore,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardBillingOutcome } from '#api/types/interfaces/dashboard-notices'
import type { DashboardBillingEvent } from '#api/types/types/dashboard-notices'
import {
  DASHBOARD_PLAN_RENEWS_FIELD,
  DASHBOARD_PLAN_TOLD_FIELD,
} from '#api/constants/dashboard'
import { DASHBOARD_UNPAID_PLAN } from '#api/constants/dashboard-defaults'
import { DASHBOARD_BILLING_EVENTS } from '#api/constants/dashboard-notices'
import {
  DASHBOARD_BILLING_RENEWAL_SLACK_MS,
  DASHBOARD_PLAN_ORDER,
  DASHBOARD_PLANS,
  dashboardPlanOffer,
} from '#api/constants/dashboard-plans'
import { programKeysRemoved } from '#api/lib/dashboard/api-keys'
import { membershipsOf } from '#api/lib/dashboard/membership'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { workspaceRowOf } from '#api/lib/dashboard/workspace'
import { workspaceStored } from '#api/lib/dashboard/plan-usage'
import { dashboardTime } from '#api/lib/dashboard/schemas'
import { DASHBOARD_LOOKUP_LANES } from '#api/constants/dashboard-trips'
import { inLanes } from '#api/lib/dashboard/lanes'
import { APP_PATHS } from '#api/constants/app-paths'
import { API_PATHS } from '#api/constants/api-paths'
import { refused } from '#api/lib/dashboard/errors'
import { isoOf } from '#api/lib/dashboard/page'
import { z } from 'zod'

export const planId = z.nativeEnum({ ...DASHBOARD_PLAN_IDS })

export const billingInterval = z.nativeEnum({ ...DASHBOARD_BILLING_INTERVALS })

export const planView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.PLAN),
  id: planId.describe('The id of the plan: `free`, `starter`, `pro` or `max`.'),
  name: z.string().describe('The name of the plan.'),
  priceCents: z
    .number()
    .int()
    .nonnegative()
    .describe('What it costs a month, in cents of a US dollar.'),
  yearlyPriceCents: z
    .number()
    .int()
    .nonnegative()
    .describe('What a year costs when it is paid by the year, in cents of a US dollar.'),
  extraEmailCents: z
    .number()
    .nonnegative()
    .nullable()
    .describe(
      'Always `null`, and kept so that programs written before 2026-12-22 still work: sending stops at the limit of a plan, and nothing is charged past it.',
    ),
  limits: z.record(z.string(), z.number()).describe('What the plan allows, by limit id: emails and requests in a month, the rest at any one time, with `storage` in bytes. An id the plan leaves out has no limit.'),
  current: z.boolean().describe('Whether the workspace is on this plan now.'),
  sold: z
    .boolean()
    .describe('Whether this installation sells the plan by the month, so a checkout can be opened.'),
  soldYearly: z.boolean().describe('Whether this installation sells the plan by the year.'),
})

export const plansView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.LIST),
  data: z.array(planView).describe('Every plan, cheapest first.'),
  connected: z
    .boolean()
    .describe('Whether a payment provider is connected. Without one no plan can be bought.'),
  interval: billingInterval
    .nullable()
    .describe('How the current plan is paid: by the `month` or by the `year`. `null` when nobody pays for it.'),
})

export const checkoutView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.CHECKOUT),
  url: z.string().describe('The address of the page to send the person to: the checkout, or the billing page.'),
})

export const invoiceView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.INVOICE),
  id: z.string().describe('The id of the invoice.'),
  number: z.string().describe('The number printed on the invoice.'),
  createdAt: dashboardTime.describe('When the invoice was issued.'),
  amountCents: z.number().int().describe('The amount, in cents.'),
  currency: z.string().describe('The currency of the amount.'),
  paid: z.boolean().describe('Whether it has been paid.'),
  product: z.string().describe('What the invoice is for.'),
})

export const invoicesView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.LIST),
  data: z.array(invoiceView).describe('The invoices of the workspace, newest first.'),
})

export const checkoutInput = z.object({
  planId: planId.describe('The plan to buy: `starter`, `pro` or `max`.'),
  interval: billingInterval
    .default(DASHBOARD_BILLING_INTERVALS.MONTH)
    .describe('Pay by the `month` or by the `year`. By the month when left out.'),
})

const noInput = z.object({})

const returnUrlOf = (context: DashboardContext): string =>
  `${context.ports.appUrl ?? ''}${APP_PATHS.DASHBOARD_SETTINGS}`

const paidPlanOf = (id: string | null | undefined): DashboardPlanOffer | null => {
  const offer = id ? dashboardPlanOffer(id) : null
  return offer && offer.id !== DASHBOARD_PLAN_IDS.FREE ? offer : null
}

const subscribedNow = (workspace: DashboardWorkspaceRow): boolean =>
  paidPlanOf(workspace.plan.id) !== null || paidPlanOf(workspace.plan.held) !== null

export const listPlans = async (context: DashboardContext) => {
  const workspace = await workspaceRowOf(context)
  const billing = context.ports.billing
  return {
    object: DASHBOARD_OBJECTS.LIST,
    connected: Boolean(billing),
    interval: workspace.plan.interval ?? null,
    data: DASHBOARD_PLAN_ORDER.map((id) => ({
      object: DASHBOARD_OBJECTS.PLAN,
      ...DASHBOARD_PLANS[id],
      extraEmailCents: null,
      current: workspace.plan.id === id,
      sold: billing?.sold(id, DASHBOARD_BILLING_INTERVALS.MONTH) ?? false,
      soldYearly: billing?.sold(id, DASHBOARD_BILLING_INTERVALS.YEAR) ?? false,
    })),
  }
}

export const startCheckout = async (
  context: DashboardContext,
  input: z.output<typeof checkoutInput>,
) => {
  const billing = context.ports.billing
  if (!billing) throw refused(DASHBOARD_REFUSALS.BILLING_OFF)
  if (!billing.sold(input.planId, input.interval)) throw refused(DASHBOARD_REFUSALS.PLAN_UNSOLD)
  const workspace = await workspaceRowOf(context)
  const returnUrl = returnUrlOf(context)
  return {
    object: DASHBOARD_OBJECTS.CHECKOUT,
    url: subscribedNow(workspace)
      ? await billing.portal(workspace.id, returnUrl)
      : await billing.checkout({
          workspaceId: workspace.id,
          planId: input.planId,
          interval: input.interval,
          email: workspace.billingEmail || context.actor.email,
          name: workspace.name,
          returnUrl,
        }),
  }
}

export const openPortal = async (context: DashboardContext) => {
  const billing = context.ports.billing
  if (!billing) throw refused(DASHBOARD_REFUSALS.BILLING_OFF)
  return {
    object: DASHBOARD_OBJECTS.CHECKOUT,
    url: await billing.portal(context.actor.workspaceId, returnUrlOf(context)),
  }
}

export const listInvoices = async (context: DashboardContext) => {
  const invoices = (await context.ports.billing?.invoices(context.actor.workspaceId)) ?? []
  return {
    object: DASHBOARD_OBJECTS.LIST,
    data: invoices.map((invoice) => ({
      object: DASHBOARD_OBJECTS.INVOICE,
      ...invoice,
      createdAt: isoOf(invoice.createdAt),
    })),
  }
}

export const unpaidPlanOf = async (
  store: DashboardStore,
  workspace: DashboardWorkspaceRow,
): Promise<DashboardPlan> => {
  const free = DASHBOARD_PLANS[DASHBOARD_PLAN_IDS.FREE]
  const [owner] = await store.rows(DASHBOARD_COLLECTIONS.MEMBERS, {
    workspaceId: workspace.id,
    filters: { role: DASHBOARD_MEMBER_ROLES.OWNER },
    limit: 1,
    offset: 0,
  })
  const ownerId = owner?.userId
  if (!ownerId) return free
  const others = (await membershipsOf(store, ownerId)).filter(
    (member) =>
      member.role === DASHBOARD_MEMBER_ROLES.OWNER && member.workspaceId !== workspace.id,
  )
  const rows = await Promise.all(
    others.map((member) =>
      store.get(DASHBOARD_COLLECTIONS.WORKSPACES, member.workspaceId, member.workspaceId),
    ),
  )
  return rows.some((row) => row?.plan.id === free.id) ? DASHBOARD_UNPAID_PLAN : free
}

const teammatesRemoved = async (
  store: DashboardStore,
  workspaceId: string,
): Promise<DashboardMemberRow[]> => {
  const members = await store.rows(DASHBOARD_COLLECTIONS.MEMBERS, {
    workspaceId,
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  const gone = members.filter((member) => member.role !== DASHBOARD_MEMBER_ROLES.OWNER)
  await store.removeMany(
    DASHBOARD_COLLECTIONS.MEMBERS,
    workspaceId,
    gone.map((member) => member.id),
  )
  await inLanes(
    gone.flatMap((member) => member.userId ?? []),
    DASHBOARD_LOOKUP_LANES,
    (personId) => programKeysRemoved(store, workspaceId, personId),
  )
  return gone.filter((member) => member.status === DASHBOARD_MEMBER_STATUSES.ACTIVE)
}

const cancelsAtOf = (before: DashboardPlanRow, change: DashboardBillingChange): number | null => {
  if (!change.active || !change.planId) return null
  if (change.cancels === undefined) return before.cancelsAt ?? null
  return change.cancels ? (change.renewsAt ?? before.paidUntil ?? null) : null
}

const nextPlanOf = (
  change: DashboardBillingChange,
  cancelsAt: number | null,
): DashboardPlanNext | null => {
  if (!change.next || cancelsAt !== null) return null
  const { planId, interval } = change.next
  return planId === change.planId && interval === change.interval ? null : change.next
}

const billingEventOf = (
  before: DashboardPlanRow,
  change: DashboardBillingChange,
  cancelsAt: number | null,
): DashboardBillingEvent | null => {
  const was = paidPlanOf(before.id)
  if (change.active && change.planId) {
    if (!was) {
      return before.held ? DASHBOARD_BILLING_EVENTS.RECOVERED : DASHBOARD_BILLING_EVENTS.STARTED
    }
    if (was.id !== change.planId || (before.interval ?? null) !== change.interval) {
      return DASHBOARD_BILLING_EVENTS.CHANGED
    }
    const cancelled = before.cancelsAt ?? null
    if (cancelsAt !== null && cancelled === null) return DASHBOARD_BILLING_EVENTS.CANCELLED
    if (cancelsAt === null && cancelled !== null) return DASHBOARD_BILLING_EVENTS.KEPT
    const renewed =
      change.renewsAt !== null &&
      typeof before.paidUntil === 'number' &&
      change.renewsAt > before.paidUntil + DASHBOARD_BILLING_RENEWAL_SLACK_MS
    return renewed ? DASHBOARD_BILLING_EVENTS.RENEWED : null
  }
  if (change.ended) return was || before.held ? DASHBOARD_BILLING_EVENTS.ENDED : null
  return was && change.overdue ? DASHBOARD_BILLING_EVENTS.FAILED : null
}

const passedOver = (before: DashboardPlanRow, change: DashboardBillingChange): boolean => {
  const { subscriptionId, toldAt } = before
  if (toldAt !== undefined && change.toldAt !== undefined && change.toldAt < toldAt) return true
  if (change.active || !subscriptionId || !change.subscriptionId) return false
  return change.subscriptionId !== subscriptionId
}

export const changeBilling = async (
  store: DashboardStore,
  now: number,
  change: DashboardBillingChange,
): Promise<DashboardBillingOutcome | null> => {
  const workspace = await workspaceStored(store, now, change.workspaceId)
  if (!workspace) return null
  const before = workspace.plan
  if (passedOver(before, change)) return null
  const was = paidPlanOf(before.id)
  const paying = change.active && change.planId ? DASHBOARD_PLANS[change.planId] : null
  const offer = paying ?? (await unpaidPlanOf(store, workspace))
  const cancelsAt = cancelsAtOf(before, change)
  const next = nextPlanOf(change, cancelsAt)
  const held = paying || change.ended ? null : (was?.id ?? before.held ?? null)
  const event = billingEventOf(before, change, cancelsAt)
  const subscriptionId =
    paying || held ? (change.subscriptionId ?? before.subscriptionId) : undefined
  const toldAt = change.toldAt ?? before.toldAt
  const plan: DashboardPlanRow = {
    id: offer.id,
    name: offer.name,
    limits: offer.limits,
    renewsAt: before.renewsAt,
    ...(paying ? { interval: change.interval, paidUntil: change.renewsAt } : {}),
    ...(paying && cancelsAt !== null ? { cancelsAt } : {}),
    ...(paying && next ? { next } : {}),
    ...(held ? { held } : {}),
    ...(subscriptionId ? { subscriptionId } : {}),
    ...(toldAt === undefined ? {} : { toldAt }),
  }
  const saved = await store.amend(DASHBOARD_COLLECTIONS.WORKSPACES, workspace.id, workspace.id, {
    at: now,
    when: {
      [DASHBOARD_PLAN_RENEWS_FIELD]: before.renewsAt,
      [DASHBOARD_PLAN_TOLD_FIELD]: before.toldAt ?? null,
    },
    set: { plan },
  })
  if (!saved) return changeBilling(store, now, change)
  const removed = change.ended && !paying ? await teammatesRemoved(store, workspace.id) : []
  const falls =
    event === DASHBOARD_BILLING_EVENTS.CANCELLED ? (await unpaidPlanOf(store, workspace)).id : plan.id
  return {
    workspace,
    plan,
    event,
    about: (paying ?? was ?? paidPlanOf(before.held))?.name ?? before.name,
    falls,
    removed,
  }
}

export const applyBillingChange = async (
  store: DashboardStore,
  now: number,
  change: DashboardBillingChange,
): Promise<boolean> => (await changeBilling(store, now, change)) !== null

export const billingPlans = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.BILLING,
  call: DASHBOARD_CALLS.PLANS,
  title: 'List plans',
  description:
    'The plans, what each allows, what it costs by the month and by the year, and which one the workspace is on. A plan has one price: at its limit sending stops, and a larger plan allows more.',
  ask: 'Which plan is this workspace on, and what does the next one allow?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.WORKSPACE_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_BILLING_PLANS },
  input: noInput,
  output: plansView,
  sample: {},
  run: listPlans,
})

export const billingCheckout = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.BILLING,
  call: DASHBOARD_CALLS.CHECKOUT,
  title: 'Start checkout',
  description:
    'Answers with the address of a checkout page for a plan, paid by the month or by the year. The plan changes once it is paid. A workspace that already pays for a plan gets the address of its billing page instead, where it moves to another plan or period, so that it never pays for two.',
  ask: 'Give me the checkout link for the Pro plan.',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { openWorld: true },
  scope: DASHBOARD_SCOPES.WORKSPACE_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_BILLING_CHECKOUT },
  input: checkoutInput,
  output: checkoutView,
  sample: { planId: DASHBOARD_PLAN_IDS.PRO },
  run: startCheckout,
})

export const billingPortal = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.BILLING,
  call: DASHBOARD_CALLS.PORTAL,
  title: 'Open billing portal',
  description:
    'Answers with the address of the page where the card, the plan and past invoices are managed.',
  ask: 'Where do I change the card?',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { openWorld: true },
  scope: DASHBOARD_SCOPES.WORKSPACE_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_BILLING_PORTAL },
  input: noInput,
  output: checkoutView,
  sample: {},
  run: openPortal,
})

export const billingInvoices = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.BILLING,
  call: DASHBOARD_CALLS.INVOICES,
  title: 'List invoices',
  description: 'What the workspace has been charged, newest first, up to 50 invoices. The list is empty when no payment provider is connected.',
  ask: 'Show the invoices of this workspace.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.WORKSPACE_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_BILLING_INVOICES },
  input: noInput,
  output: invoicesView,
  sample: {},
  run: listInvoices,
})

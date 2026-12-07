import {
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_PLAN_IDS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import type {
  DashboardBillingChange,
  DashboardContext,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import { DASHBOARD_PLAN_ORDER, DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { workspaceRowOf } from '#api/lib/dashboard/workspace'
import { nextMonthOf } from '#api/lib/dashboard/plan-usage'
import { dashboardTime } from '#api/lib/dashboard/schemas'
import { APP_PATHS } from '#api/constants/app-paths'
import { API_PATHS } from '#api/constants/api-paths'
import { refused } from '#api/lib/dashboard/errors'
import { isoOf } from '#api/lib/dashboard/page'
import { z } from 'zod'

const planId = z.nativeEnum({ ...DASHBOARD_PLAN_IDS })

const billingInterval = z.nativeEnum({ ...DASHBOARD_BILLING_INTERVALS })

export const planView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.PLAN),
  id: planId.describe('The id of the plan: `free`, `pro` or `max`.'),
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
      'What every 1,000 emails past a limit cost, in cents of a US dollar. `null` when sending stops at the limit instead.',
    ),
  limits: z.record(z.string(), z.number()).describe('What the plan allows in a month, by limit id.'),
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
  url: z.string().describe('The address of the page to send the person to.'),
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
  planId: planId.describe('The plan to buy: `pro` or `max`.'),
  interval: billingInterval
    .default(DASHBOARD_BILLING_INTERVALS.MONTH)
    .describe('Pay by the `month` or by the `year`. By the month when left out.'),
})

const noInput = z.object({})

const returnUrlOf = (context: DashboardContext): string =>
  `${context.ports.appUrl ?? ''}${APP_PATHS.DASHBOARD_SETTINGS}`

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
  return {
    object: DASHBOARD_OBJECTS.CHECKOUT,
    url: await billing.checkout({
      workspaceId: workspace.id,
      planId: input.planId,
      interval: input.interval,
      email: workspace.billingEmail || context.actor.email,
      name: workspace.name,
      returnUrl: returnUrlOf(context),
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

export const applyBillingChange = async (
  store: DashboardStore,
  now: number,
  change: DashboardBillingChange,
): Promise<boolean> => {
  const workspace = await store.get(
    DASHBOARD_COLLECTIONS.WORKSPACES,
    change.workspaceId,
    change.workspaceId,
  )
  if (!workspace) return false
  const plan =
    DASHBOARD_PLANS[change.active && change.planId ? change.planId : DASHBOARD_PLAN_IDS.FREE]
  await store.put(DASHBOARD_COLLECTIONS.WORKSPACES, {
    ...workspace,
    updatedAt: now,
    plan: {
      id: plan.id,
      name: plan.name,
      limits: plan.limits,
      renewsAt: now < workspace.plan.renewsAt ? workspace.plan.renewsAt : nextMonthOf(now),
      ...(change.active && change.planId
        ? { interval: change.interval, paidUntil: change.renewsAt }
        : {}),
    },
  })
  return true
}

export const billingPlans = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.BILLING,
  call: DASHBOARD_CALLS.PLANS,
  title: 'List plans',
  description:
    'The plans, what each allows in a month, what it costs by the month and by the year, what emails past a limit cost, and which one the workspace is on.',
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
    'Answers with the address of a checkout page for a plan, paid by the month or by the year. The plan changes once it is paid.',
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
  description: 'What the workspace has been charged, newest first.',
  ask: 'Show the invoices of this workspace.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.WORKSPACE_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_BILLING_INVOICES },
  input: noInput,
  output: invoicesView,
  sample: {},
  run: listInvoices,
})

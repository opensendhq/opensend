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
  DashboardBillingPort,
  DashboardContext,
  DashboardMemberRow,
  DashboardPlan,
  DashboardPlanNews,
  DashboardPlanNext,
  DashboardPlanOffer,
  DashboardPlanRow,
  DashboardStore,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardBillingOutcome } from '#api/types/interfaces/dashboard-notices'
import type { DashboardBillingEvent } from '#api/types/types/dashboard-notices'
import {
  DASHBOARD_CUSTOMER_FIELD,
  DASHBOARD_PLAN_OWES_FIELD,
  DASHBOARD_PLAN_RENEWS_FIELD,
  DASHBOARD_PLAN_TOLD_FIELD,
} from '#api/constants/dashboard'
import { DASHBOARD_UNPAID_PLAN } from '#api/constants/dashboard-defaults'
import { DASHBOARD_BILLING_EVENTS, DASHBOARD_NOTICE_TABS } from '#api/constants/dashboard-notices'
import {
  DASHBOARD_BILLING_BOUGHT_PARAM,
  DASHBOARD_BILLING_INTERVAL_PARAM,
  DASHBOARD_BILLING_PLAN_PARAM,
  DASHBOARD_BILLING_RENEWAL_SLACK_MS,
  DASHBOARD_PLAN_ORDER,
  DASHBOARD_PLANS,
  dashboardPlanOffer,
} from '#api/constants/dashboard-plans'
import { programKeysRemoved } from '#api/lib/dashboard/api-keys'
import { checkoutLookOf } from '#api/lib/dashboard/checkout-look'
import { membershipsOf } from '#api/lib/dashboard/membership'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { noticeLink } from '#api/lib/dashboard/notices'
import { workspaceRowOf } from '#api/lib/dashboard/workspace'
import { workspaceStored } from '#api/lib/dashboard/plan-usage'
import { dashboardTime } from '#api/lib/dashboard/schemas'
import { DASHBOARD_LOOKUP_LANES } from '#api/constants/dashboard-trips'
import { inLanes } from '#api/lib/dashboard/lanes'
import { API_PATHS } from '#api/constants/api-paths'
import { DashboardError, notFound, refused } from '#api/lib/dashboard/errors'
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
      'What every 1,000 emails past the limit cost, in cents of a US dollar, counted email by email. `null` when sending stops at the limit and nothing is charged past it.',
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

const billingTabOf = ({ ports, actor }: DashboardContext): string =>
  noticeLink(ports, actor.workspaceId, DASHBOARD_NOTICE_TABS.BILLING)

const switchUrlOf = (
  context: DashboardContext,
  { planId, interval }: z.output<typeof checkoutInput>,
): string =>
  `${billingTabOf(context)}&${DASHBOARD_BILLING_PLAN_PARAM}=${planId}&${DASHBOARD_BILLING_INTERVAL_PARAM}=${interval}`

const paidPlanOf = (id: string | null | undefined): DashboardPlanOffer | null => {
  const offer = id ? dashboardPlanOffer(id) : null
  return offer && offer.id !== DASHBOARD_PLAN_IDS.FREE ? offer : null
}

const alreadyOn = (
  { plan }: DashboardWorkspaceRow,
  { planId, interval }: z.output<typeof checkoutInput>,
): boolean => {
  const { planId: heads, interval: paidBy } = plan.next ?? { planId: plan.id, interval: plan.interval }
  return !plan.cancelsAt && heads === planId && paidBy === interval
}

const customerOf = async (
  { actor, store, ports }: DashboardContext,
  billing: DashboardBillingPort,
  workspace: DashboardWorkspaceRow,
): Promise<string> => {
  const { id, name, billingEmail, customerId: known } = workspace
  const customerId = await billing.customer({
    workspaceId: id,
    email: billingEmail || actor.email,
    name,
    known,
  })
  if (customerId === known) return known
  const kept = await store.amend(DASHBOARD_COLLECTIONS.WORKSPACES, id, id, {
    at: ports.now(),
    when: { [DASHBOARD_CUSTOMER_FIELD]: known ?? null },
    set: { [DASHBOARD_CUSTOMER_FIELD]: customerId },
  })
  if (kept) return customerId
  const stored = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, id, id)
  return stored?.customerId ?? customerId
}

export const listPlans = async (context: DashboardContext) => {
  const workspace = await workspaceRowOf(context)
  const billing = context.ports.billing
  return {
    object: DASHBOARD_OBJECTS.LIST,
    connected: Boolean(billing),
    interval: workspace.plan.interval ?? null,
    data: DASHBOARD_PLAN_ORDER.map((id) => {
      const sold = billing?.sold(id) ?? false
      return {
        object: DASHBOARD_OBJECTS.PLAN,
        ...DASHBOARD_PLANS[id],
        current: workspace.plan.id === id,
        sold,
        soldYearly: sold,
      }
    }),
  }
}

export const startCheckout = async (
  context: DashboardContext,
  input: z.output<typeof checkoutInput>,
) => {
  const billing = context.ports.billing
  if (!billing) throw refused(DASHBOARD_REFUSALS.BILLING_OFF)
  if (!billing.sold(input.planId)) throw refused(DASHBOARD_REFUSALS.PLAN_UNSOLD)
  const workspace = await workspaceRowOf(context)
  const object = DASHBOARD_OBJECTS.CHECKOUT
  if (paidPlanOf(workspace.plan.id)) {
    if (alreadyOn(workspace, input)) throw refused(DASHBOARD_REFUSALS.PLAN_CURRENT)
    return { object, url: switchUrlOf(context, input) }
  }
  const billingTab = billingTabOf(context)
  if (workspace.customerId && paidPlanOf(workspace.plan.held)) {
    return { object, url: await billing.portal(workspace.customerId, billingTab) }
  }
  const customerId = await customerOf(context, billing, workspace)
  const returnUrl = `${billingTab}&${DASHBOARD_BILLING_BOUGHT_PARAM}=1`
  const url = await billing.checkout({
    workspaceId: workspace.id,
    customerId,
    planId: input.planId,
    interval: input.interval,
    returnUrl,
    backUrl: billingTab,
    look: checkoutLookOf(context.ports, context.request),
  })
  const { id } = workspace
  if (await context.store.get(DASHBOARD_COLLECTIONS.WORKSPACES, id, id)) {
    return { object, url: url ?? returnUrl }
  }
  await billing.forget({ customerId, reports: [], lately: false })
  throw notFound(DASHBOARD_OBJECTS.WORKSPACE, id)
}

const customerGone = (cause: unknown): boolean =>
  cause instanceof DashboardError && cause.code === DASHBOARD_REFUSALS.NOT_SUBSCRIBED

const debtForgotten = async (
  { ports, store }: DashboardContext,
  { id, customerId, plan }: DashboardWorkspaceRow,
): Promise<void> => {
  if (!plan.owes || paidPlanOf(plan.id)) return
  await store.amend(DASHBOARD_COLLECTIONS.WORKSPACES, id, id, {
    at: ports.now(),
    when: {
      [DASHBOARD_CUSTOMER_FIELD]: customerId ?? null,
      [DASHBOARD_PLAN_TOLD_FIELD]: plan.toldAt ?? null,
    },
    set: { [DASHBOARD_PLAN_OWES_FIELD]: false },
  })
}

export const openPortal = async (context: DashboardContext) => {
  const billing = context.ports.billing
  if (!billing) throw refused(DASHBOARD_REFUSALS.BILLING_OFF)
  const workspace = await workspaceRowOf(context)
  if (!workspace.customerId) throw refused(DASHBOARD_REFUSALS.NOT_SUBSCRIBED)
  try {
    return {
      object: DASHBOARD_OBJECTS.CHECKOUT,
      url: await billing.portal(workspace.customerId, billingTabOf(context)),
    }
  } catch (cause) {
    if (customerGone(cause)) await debtForgotten(context, workspace)
    throw cause
  }
}

export const listInvoices = async (context: DashboardContext) => {
  const { billing } = context.ports
  const customerId = billing ? (await workspaceRowOf(context)).customerId : null
  const invoices = billing && customerId ? await billing.invoices(customerId) : []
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

const teammatesOf = async (
  store: DashboardStore,
  workspaceId: string,
): Promise<DashboardMemberRow[]> => {
  const members = await store.rows(DASHBOARD_COLLECTIONS.MEMBERS, {
    workspaceId,
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  return members.filter((member) => member.role !== DASHBOARD_MEMBER_ROLES.OWNER)
}

export const teammatesRemoved = async (
  store: DashboardStore,
  workspaceId: string,
): Promise<void> => {
  const gone = await teammatesOf(store, workspaceId)
  await inLanes(
    gone.flatMap((member) => member.userId ?? []),
    DASHBOARD_LOOKUP_LANES,
    (personId) => programKeysRemoved(store, workspaceId, personId),
  )
  await store.removeMany(
    DASHBOARD_COLLECTIONS.MEMBERS,
    workspaceId,
    gone.map((member) => member.id),
  )
}

export const isRoomier = (before: DashboardPlanRow, plan: DashboardPlanRow): boolean =>
  plan.id !== before.id || Boolean(plan.owes) !== Boolean(before.owes)

export const hasNews = ({ event, opened, removed, before, plan }: DashboardPlanNews): boolean =>
  event !== null || opened || removed.length > 0 || isRoomier(before, plan)

const cancelsAtOf = (before: DashboardPlanRow, change: DashboardBillingChange): number | null => {
  if (!change.active) return null
  return change.cancelsAt === undefined ? (before.cancelsAt ?? null) : change.cancelsAt
}

const nextPlanOf = (
  change: DashboardBillingChange,
  cancelsAt: number | null,
): DashboardPlanNext | null => {
  if (!change.next || cancelsAt !== null) return null
  const { planId, interval } = change.next
  return planId === change.planId && interval === change.interval ? null : change.next
}

const untilPaidOf = (
  { held, owes }: DashboardPlanRow,
  change: DashboardBillingChange,
): DashboardBillingChange => ({
  ...change,
  ...(held && change.arriving && !change.ended ? { active: false, overdue: true } : {}),
  ...(owes && change.settling ? { owes: true } : {}),
})

const owedEventOf = (
  before: DashboardPlanRow,
  change: DashboardBillingChange,
): DashboardBillingEvent | null => {
  if (Boolean(change.owes) === Boolean(before.owes)) return null
  return change.owes ? DASHBOARD_BILLING_EVENTS.OWED : DASHBOARD_BILLING_EVENTS.SETTLED
}

const plannedEventOf = (
  { next: before }: DashboardPlanRow,
  next: DashboardPlanNext | null,
): DashboardBillingEvent | null => {
  if (before?.planId === next?.planId && before?.interval === next?.interval) return null
  return next ? DASHBOARD_BILLING_EVENTS.PLANNED : DASHBOARD_BILLING_EVENTS.KEPT
}

const billingEventOf = (
  before: DashboardPlanRow,
  change: DashboardBillingChange,
  cancelsAt: number | null,
  next: DashboardPlanNext | null,
): DashboardBillingEvent | null => {
  const was = paidPlanOf(before.id)
  if (change.active) {
    if (!was) {
      return before.held ? DASHBOARD_BILLING_EVENTS.RECOVERED : DASHBOARD_BILLING_EVENTS.STARTED
    }
    if (was.id !== change.planId || (before.interval ?? null) !== change.interval) {
      return DASHBOARD_BILLING_EVENTS.CHANGED
    }
    const cancelled = before.cancelsAt ?? null
    if (cancelsAt !== null && cancelled === null) return DASHBOARD_BILLING_EVENTS.CANCELLED
    if (cancelsAt === null && cancelled !== null) return DASHBOARD_BILLING_EVENTS.KEPT
    const planned = change.next === undefined ? null : plannedEventOf(before, next)
    if (planned) return planned
    const renewed =
      change.renewsAt !== null &&
      typeof before.paidUntil === 'number' &&
      change.renewsAt > before.paidUntil + DASHBOARD_BILLING_RENEWAL_SLACK_MS
    return renewed ? DASHBOARD_BILLING_EVENTS.RENEWED : owedEventOf(before, change)
  }
  if (change.ended) {
    return was || before.held ? DASHBOARD_BILLING_EVENTS.ENDED : owedEventOf(before, change)
  }
  return was && change.overdue ? DASHBOARD_BILLING_EVENTS.FAILED : null
}

const heldPlanOf = (before: DashboardPlanRow, change: DashboardBillingChange): string | null =>
  paidPlanOf(before.id) || before.held ? change.planId : null

const passedOver = (before: DashboardPlanRow, change: DashboardBillingChange): boolean => {
  const { subscriptionId, toldAt } = before
  if (toldAt !== undefined && change.toldAt !== undefined && change.toldAt < toldAt) return true
  if (change.active || !subscriptionId || !change.subscriptionId) return false
  return change.subscriptionId !== subscriptionId
}

export const changeBilling = async (
  store: DashboardStore,
  now: number,
  told: DashboardBillingChange,
  opened: boolean = false,
): Promise<DashboardBillingOutcome | null> => {
  const workspace = await workspaceStored(store, now, told.workspaceId)
  if (!workspace) return null
  const before = workspace.plan
  if (passedOver(before, told)) return null
  const change = untilPaidOf(before, told)
  const was = paidPlanOf(before.id)
  const paying = change.active ? DASHBOARD_PLANS[change.planId] : null
  const cancelsAt = cancelsAtOf(before, change)
  const next = nextPlanOf(change, cancelsAt)
  const held = paying || change.ended ? null : heldPlanOf(before, change)
  const event = billingEventOf(before, change, cancelsAt, next)
  const isStaying = paying !== null && event !== DASHBOARD_BILLING_EVENTS.CANCELLED
  const [lands, team] = await Promise.all([
    isStaying ? paying : unpaidPlanOf(store, workspace),
    change.ended && !paying ? teammatesOf(store, workspace.id) : [],
  ])
  const offer = paying ?? lands
  const subscriptionId =
    paying || held ? (change.subscriptionId ?? before.subscriptionId) : undefined
  const customerId = paying || !workspace.customerId ? change.customerId : undefined
  const toldAt = change.toldAt ?? before.toldAt
  const plan: DashboardPlanRow = {
    id: offer.id,
    name: offer.name,
    limits: offer.limits,
    renewsAt: before.renewsAt,
    ...(paying ? { interval: change.interval, paidUntil: change.renewsAt } : {}),
    ...(paying && cancelsAt !== null ? { cancelsAt } : {}),
    ...(paying && next ? { next } : {}),
    ...(change.owes && (paying || change.ended) ? { owes: true } : {}),
    ...(held ? { held } : {}),
    ...(subscriptionId ? { subscriptionId } : {}),
    ...(toldAt === undefined ? {} : { toldAt }),
  }
  const news: DashboardPlanNews = {
    at: now,
    before,
    plan,
    event,
    about: (paying ?? paidPlanOf(held) ?? was ?? paidPlanOf(before.held))?.name ?? before.name,
    falls: lands.id,
    opened,
    removed: team.filter((member) => member.status === DASHBOARD_MEMBER_STATUSES.ACTIVE),
    change,
  }
  const saved = await store.amend(DASHBOARD_COLLECTIONS.WORKSPACES, workspace.id, workspace.id, {
    at: now,
    when: {
      [DASHBOARD_PLAN_RENEWS_FIELD]: before.renewsAt,
      [DASHBOARD_PLAN_TOLD_FIELD]: before.toldAt ?? null,
    },
    set: {
      plan,
      ...(customerId ? { [DASHBOARD_CUSTOMER_FIELD]: customerId } : {}),
      ...(hasNews(news) ? { planNews: news } : {}),
    },
  })
  return saved ? { ...news, workspace } : changeBilling(store, now, told, opened)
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
    'The plans, what each allows, what it costs by the month and by the year, and which one the workspace is on. `extraEmailCents` says whether sending stops at the limit or what 1,000 emails more cost.',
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
    'Answers with the address of a checkout page for a plan. The plan changes once it is paid. A workspace that pays already gets the address of its billing page instead, where a person confirms the move, so it never pays for two.',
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
    'Answers with the address of the page to change the card and the name, address and tax ID on the invoices, read them and cancel the plan. The workspace must have opened a checkout before.',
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

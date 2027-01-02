import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_PLANS, dashboardPlanPriceCents } from '#api/constants/dashboard-plans'
import { DASHBOARD_ROLE_BY_PROGRAM } from '#api/constants/dashboard-refusals'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_CALLS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_PLAN_IDS,
  DASHBOARD_PLAN_STARTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { billingInterval, planId } from '#api/lib/dashboard/billing'
import { billingTurnOf } from '#api/lib/dashboard/billing-turn'
import { forbidden, refused, refusedWith } from '#api/lib/dashboard/errors'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { isoOf } from '#api/lib/dashboard/page'
import { oneMoveAtOnce } from '#api/lib/dashboard/plan-move-claim'
import { dashboardTime } from '#api/lib/dashboard/schemas'
import { workspaceRowOf } from '#api/lib/dashboard/workspace'
import type {
  DashboardContext,
  DashboardPlanMove,
  DashboardPlanMoveRequest,
  DashboardPlanMoving,
} from '#api/types/interfaces/dashboard'
import { z } from 'zod'

export const planChangeInput = z.object({
  planId: planId.describe(
    'The plan to move to: `starter`, `pro` or `max`, or `free` to cancel the plan.',
  ),
  interval: billingInterval
    .default(DASHBOARD_BILLING_INTERVALS.MONTH)
    .describe('Pay by the `month` or by the `year`. By the month when left out.'),
})

export const planEditInput = planChangeInput.extend({
  dueCents: z
    .number()
    .int()
    .min(0)
    .optional()
    .describe(
      'The `dueCents` of the answer that showed what the change costs. When it costs more by then, nothing is charged and nothing changes, and the answer is `amount_changed`. Somebody else who changes the plan in the same moment gets that answer too. A cent or two do not count, since what is left of a period is counted by the second. Left out, the change is made at what it costs.',
    ),
})

export const planChangeView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.PLAN_CHANGE),
  planId: planId.describe('The plan the workspace moves to.'),
  interval: billingInterval.describe('How that plan is paid: by the `month` or by the `year`.'),
  starts: z
    .nativeEnum({ ...DASHBOARD_PLAN_STARTS })
    .describe(
      'When the change starts: `now`, at the `renewal` of the plan it has, or `kept` when the plan stays as it is and a cancellation or a move that was planned is called off.',
    ),
  startsAt: dashboardTime.describe('The moment it starts.'),
  dueCents: z
    .number()
    .int()
    .describe(
      'What is charged at once, in cents, before any tax the preview could not know: the new plan and the extra emails sent up to a few minutes ago, less what is left of the period that is paid for. Extra emails of the last minutes come with the next invoice, at the price of the new plan. Send it back with the change, so that nobody pays more than they were shown.',
    ),
  creditCents: z
    .number()
    .int()
    .describe('What is left over, in cents. It is taken off the next invoices.'),
  priceCents: z
    .number()
    .int()
    .describe('What the plan costs for one such period from then on, in cents.'),
  extraEmailCents: z
    .number()
    .nullable()
    .describe(
      'What every 1,000 emails past the limit of that plan cost, in cents, or `null` when sending stops there.',
    ),
  currency: z.string().describe('The currency of the amounts.'),
})

export const personAsks = ({ actor }: DashboardContext): boolean =>
  actor.kind === DASHBOARD_ACTOR_KINDS.SESSION || actor.kind === DASHBOARD_ACTOR_KINDS.DEMO

const moveOf = async (
  context: DashboardContext,
  { planId: wanted, interval }: z.output<typeof planChangeInput>,
): Promise<DashboardPlanMoving> => {
  if (!personAsks(context)) throw forbidden()
  if (context.actor.byProgram) throw refusedWith(DASHBOARD_ROLE_BY_PROGRAM)
  const { billing } = context.ports
  if (!billing) throw refused(DASHBOARD_REFUSALS.BILLING_OFF)
  if (wanted !== DASHBOARD_PLAN_IDS.FREE && !billing.sold(wanted)) {
    throw refused(DASHBOARD_REFUSALS.PLAN_UNSOLD)
  }
  const { customerId, plan } = await workspaceRowOf(context)
  const { subscriptionId } = plan
  if (!customerId || !subscriptionId) throw refused(DASHBOARD_REFUSALS.NOT_SUBSCRIBED)
  return { billing, request: { customerId, subscriptionId, planId: wanted, interval } }
}

const viewOf = (
  { planId: wanted, interval }: DashboardPlanMoveRequest,
  move: DashboardPlanMove,
) => {
  const plan = DASHBOARD_PLANS[wanted]
  return {
    object: DASHBOARD_OBJECTS.PLAN_CHANGE,
    planId: wanted,
    interval,
    ...move,
    startsAt: isoOf(move.startsAt),
    priceCents: dashboardPlanPriceCents(plan, interval),
    extraEmailCents: plan.extraEmailCents,
  }
}

export const inspectPlanChange = async (
  context: DashboardContext,
  input: z.output<typeof planChangeInput>,
) => {
  const { billing, request } = await moveOf(context, input)
  return viewOf(request, await billing.preview(request))
}

export const editPlan = async (
  context: DashboardContext,
  input: z.output<typeof planEditInput>,
) => {
  const { billing, request } = await moveOf(context, input)
  const { store, ports, actor } = context
  const turn = billingTurnOf(store, ports)
  const move = await oneMoveAtOnce(context, request, () =>
    billing.move(request, input.dueCents ?? null, (work) => turn(actor.workspaceId, work)),
  )
  return viewOf(request, move)
}

export const billingInspect = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.BILLING,
  call: DASHBOARD_CALLS.INSPECT,
  title: 'Preview plan change',
  description:
    'What it costs to move the workspace to another plan or period, and when that starts. Nothing changes. A larger plan, and a year in place of months, starts at once. A smaller plan, and months in place of a year, start when the paid period ends. It answers a signed-in person only.',
  ask: 'What would it cost to move to the Max plan today?',
  effect: DASHBOARD_EFFECTS.READ,
  hints: { openWorld: true },
  scope: DASHBOARD_SCOPES.WORKSPACE_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_BILLING_CHANGE },
  input: planChangeInput,
  output: planChangeView,
  sample: { planId: DASHBOARD_PLAN_IDS.MAX },
  run: inspectPlanChange,
})

export const billingEdit = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.BILLING,
  call: DASHBOARD_CALLS.EDIT,
  title: 'Change plan',
  description:
    'Moves a workspace that pays for a plan to another plan or period, or cancels the plan with `free`. What is due at once is charged to its card, so it answers a signed-in person only: neither a leaked key nor an assistant can spend. The plan of the workspace changes when the payment provider confirms it, a few seconds later.',
  ask: 'Move this workspace to the Max plan.',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { openWorld: true },
  scope: DASHBOARD_SCOPES.WORKSPACE_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_BILLING_CHANGE },
  input: planEditInput,
  output: planChangeView,
  sample: { planId: DASHBOARD_PLAN_IDS.MAX },
  run: editPlan,
})

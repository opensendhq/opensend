import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_EXTRA_LIMIT_MOST } from '#api/constants/dashboard-extra-emails'
import { DASHBOARD_ROLE_BY_PROGRAM } from '#api/constants/dashboard-refusals'
import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { personAsks } from '#api/lib/dashboard/billing-switch'
import { forbidden, refused, refusedWith } from '#api/lib/dashboard/errors'
import { extraLimitOf, extrasSettled } from '#api/lib/dashboard/extra-emails'
import { limitWaitsWoken } from '#api/lib/dashboard/limit-waits'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { ceilingSetNoticed } from '#api/lib/dashboard/notices'
import { planNameOf } from '#api/lib/dashboard/plan-usage'
import { workspaceView } from '#api/lib/dashboard/schemas'
import { workspaceRowOf, workspaceViewOf } from '#api/lib/dashboard/workspace'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import { z } from 'zod'

export const billingUpdateInput = z.object({
  extraLimit: z
    .number()
    .int()
    .min(0)
    .max(DASHBOARD_EXTRA_LIMIT_MOST)
    .nullable()
    .describe(
      'The most emails past the limits of the plan that a calendar month may have, both kinds together. Sending stops there until the count starts again. `0` stops it at the limits of the plan, and `null` removes the ceiling.',
    ),
})

export const updateBilling = async (
  context: DashboardContext,
  { extraLimit }: z.output<typeof billingUpdateInput>,
) => {
  const { store, ports } = context
  if (!personAsks(context)) throw forbidden()
  if (context.actor.byProgram) throw refusedWith(DASHBOARD_ROLE_BY_PROGRAM)
  if (!ports.billing) throw refused(DASHBOARD_REFUSALS.BILLING_OFF)
  const { id, customerId, plan } = await workspaceRowOf(context)
  if (!customerId || !plan.subscriptionId) throw refused(DASHBOARD_REFUSALS.NOT_SUBSCRIBED)
  const now = ports.now()
  await store.adjust(DASHBOARD_COLLECTIONS.WORKSPACES, id, id, { at: now, set: { extraLimit } })
  if (extraLimit !== 0) await limitWaitsWoken(store, now, id)
  const saved = await workspaceRowOf(context)
  const ceiling = extraLimitOf(saved)
  if (ceiling !== null) {
    await ceilingSetNoticed(store, ports, {
      workspace: saved,
      ceiling,
      used: extrasSettled(saved),
      plan: planNameOf(saved),
    })
  }
  return workspaceViewOf(context, saved)
}

export const billingUpdate = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.BILLING,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Set ceiling for extra emails',
  description:
    'Sets, changes or removes the ceiling a workspace gives itself for emails past the limits of its plan. With a ceiling, a calendar month has at most that many extra emails, both kinds together, and sending stops there until the count starts again. Single emails scheduled while there was no ceiling still go out and are charged, and a broadcast scheduled for later stops at the ceiling. It decides what a month can cost, so it answers a signed-in person only: neither a leaked key nor an assistant can lift it.',
  ask: 'Stop sending after 10,000 extra emails a month.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.WORKSPACE_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_BILLING_EXTRA },
  input: billingUpdateInput,
  output: workspaceView,
  sample: { extraLimit: 10_000 },
  run: updateBilling,
})

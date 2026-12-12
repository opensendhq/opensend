import {
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_METHOD_KINDS,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_ACTIVITY_OUTCOMES } from '#api/constants/dashboard-activity'
import { actionOutcomeOf, noteAction } from '#api/lib/dashboard/activity-record'
import { forbidden, invalidInput, refusedWith, unauthorized } from '#api/lib/dashboard/errors'
import { imagesNoticed } from '#api/lib/dashboard/image-discovery'
import type {
  DashboardContext,
  DashboardMethod,
  DashboardMethodSpec,
} from '#api/types/interfaces/dashboard'
import type { z, ZodTypeAny } from 'zod'

export const defineDashboardMethod = <Input extends ZodTypeAny, Output extends ZodTypeAny>(
  spec: DashboardMethodSpec<Input, Output>,
): DashboardMethod<Input, Output> => ({
  ...spec,
  name: `${spec.namespace}.${spec.call}`,
  kind:
    spec.effect === DASHBOARD_EFFECTS.READ && spec.http.method === DASHBOARD_HTTP_METHODS.GET
      ? DASHBOARD_METHOD_KINDS.QUERY
      : DASHBOARD_METHOD_KINDS.MUTATION,
})

export const checkedInput = <Input extends ZodTypeAny, Output extends ZodTypeAny>(
  method: DashboardMethod<Input, Output>,
  context: DashboardContext,
  raw: unknown,
): z.output<Input> => {
  if (!context.actor.scopes.includes(method.scope)) {
    throw context.actor.locked ? refusedWith(context.actor.locked) : forbidden()
  }
  const input = method.input.safeParse(raw ?? {})
  if (!input.success) throw invalidInput(input.error)
  return input.data as z.output<Input>
}

export const runDashboardMethod = async <Input extends ZodTypeAny, Output extends ZodTypeAny>(
  method: DashboardMethod<Input, Output>,
  context: DashboardContext | null,
  raw: unknown,
): Promise<z.output<Output>> => {
  if (!context) throw unauthorized()
  const noted = { method: method.name, effect: method.effect, input: raw, startedAt: context.ports.now() }
  let output: z.output<Output>
  try {
    const result: unknown = await method.run(context, checkedInput(method, context, raw))
    output = method.output.parse(result) as z.output<Output>
  } catch (cause) {
    await noteAction(context, { ...noted, ...actionOutcomeOf(cause) })
    throw cause
  }
  await imagesNoticed(method.name, context, output)
  await noteAction(context, { ...noted, outcome: DASHBOARD_ACTIVITY_OUTCOMES.DONE, output })
  return output
}

export const listedMethod = <Input extends ZodTypeAny, Output extends ZodTypeAny>(
  method: DashboardMethod<Input, Output>,
): DashboardMethod => method as unknown as DashboardMethod

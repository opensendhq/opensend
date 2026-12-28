import {
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_METHOD_KINDS,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_ACTIVITY_OUTCOMES } from '#api/constants/dashboard-activity'
import { actionOutcomeOf, noteAction } from '#api/lib/dashboard/activity-record'
import { forbidden, invalidInput, refusedWith, unauthorized } from '#api/lib/dashboard/errors'
import { imagesNoticed } from '#api/lib/dashboard/image-discovery'
import { contextNow } from '#api/lib/dashboard/live-actor'
import {
  charactersAsked,
  textRefusalOf,
  withTextRoom,
  writesText,
} from '#api/lib/dashboard/text-room'
import type {
  DashboardContext,
  DashboardMethod,
  DashboardMethodSpec,
} from '#api/types/interfaces/dashboard'
import type { DashboardScope } from '#api/types/types/dashboard-sets'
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

export const permits = (
  scopes: readonly DashboardScope[],
  { scope, alsoNeeds }: Pick<DashboardMethod, 'scope' | 'alsoNeeds'>,
): boolean => scopes.includes(scope) && (alsoNeeds === undefined || scopes.includes(alsoNeeds))

export const checkedInput = <Input extends ZodTypeAny, Output extends ZodTypeAny>(
  method: DashboardMethod<Input, Output>,
  context: DashboardContext,
  raw: unknown,
): z.output<Input> => {
  if (!permits(context.actor.scopes, listedMethod(method))) {
    throw context.actor.locked ? refusedWith(context.actor.locked) : forbidden()
  }
  const input = method.input.safeParse(raw ?? {})
  if (!input.success) throw invalidInput(input.error)
  return input.data as z.output<Input>
}

export const runDashboardMethod = async <Input extends ZodTypeAny, Output extends ZodTypeAny>(
  method: DashboardMethod<Input, Output>,
  asked: DashboardContext | null,
  raw: unknown,
): Promise<z.output<Output>> => {
  if (!asked) throw unauthorized()
  const context = await contextNow(asked)
  const noted = { method: method.name, effect: method.effect, input: raw, startedAt: context.ports.now() }
  const full = textRefusalOf(context.store, context.actor)
  let output: z.output<Output>
  try {
    const input = checkedInput(method, context, raw)
    const run = async (): Promise<unknown> => method.run(context, input)
    output = method.output.parse(
      writesText(listedMethod(method))
        ? await withTextRoom(context, charactersAsked(raw), run)
        : await run(),
    ) as z.output<Output>
  } catch (cause) {
    if (!full) await noteAction(context, { ...noted, ...actionOutcomeOf(cause) })
    throw cause
  }
  await imagesNoticed(method.name, context, output)
  if (!full) await noteAction(context, { ...noted, outcome: DASHBOARD_ACTIVITY_OUTCOMES.DONE, output })
  return output
}

export const listedMethod = <Input extends ZodTypeAny, Output extends ZodTypeAny>(
  method: DashboardMethod<Input, Output>,
): DashboardMethod => method as unknown as DashboardMethod

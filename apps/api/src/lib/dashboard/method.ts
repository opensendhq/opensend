import {
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_METHOD_KINDS,
} from '#api/constants/dashboard-sets'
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
  const result: unknown = await method.run(context, checkedInput(method, context, raw))
  const output = method.output.parse(result) as z.output<Output>
  await imagesNoticed(method.name, context, output)
  return output
}

export const listedMethod = <Input extends ZodTypeAny, Output extends ZodTypeAny>(
  method: DashboardMethod<Input, Output>,
): DashboardMethod => method as unknown as DashboardMethod

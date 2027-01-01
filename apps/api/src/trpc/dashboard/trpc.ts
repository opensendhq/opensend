import { DASHBOARD_TRPC_CODES } from '#api/constants/dashboard'
import { DASHBOARD_METHOD_KINDS } from '#api/constants/dashboard-sets'
import { dashboardErrorOf, keyRefusalOf } from '#api/lib/dashboard/errors'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import { trpcTransformer } from '#api/lib/trpc-transformer'
import { isUiErrorCause } from '#api/lib/ui-error'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type { UiErrorCause } from '#api/types/interfaces/ui-error'
import type { DashboardTrpcContext } from '#api/types/types/dashboard'
import { initTRPC, TRPCError } from '@trpc/server'
import type { z, ZodTypeAny } from 'zod'

const t = initTRPC.context<DashboardTrpcContext>().create({
  transformer: trpcTransformer,
  isDev: false,
  errorFormatter: ({ shape, error }) => {
    if (!isUiErrorCause(error.cause)) return shape
    return {
      ...shape,
      data: {
        ...shape.data,
        messageKey: error.cause.messageKey,
        messageParams: error.cause.messageParams,
      },
    }
  },
})

export const dashboardTrpcRouter = t.router

const answer = async <Input extends ZodTypeAny, Output extends ZodTypeAny>(
  method: DashboardMethod<Input, Output>,
  context: DashboardTrpcContext,
  input: z.output<Input>,
): Promise<z.input<Output>> => {
  try {
    return (await runDashboardMethod(method, context.context, input)) as z.input<Output>
  } catch (cause) {
    const error = keyRefusalOf(dashboardErrorOf(cause), context.keySent)
    throw new TRPCError({
      code: DASHBOARD_TRPC_CODES[error.kind],
      message: error.message,
      cause: {
        messageKey: error.messageKey,
        messageParams: error.params,
      } satisfies UiErrorCause,
    })
  }
}

export const dashboardQuery = <Input extends ZodTypeAny, Output extends ZodTypeAny>(
  method: DashboardMethod<Input, Output>,
) => {
  if (method.kind !== DASHBOARD_METHOD_KINDS.QUERY) throw new Error(`${method.name} is not a query`)
  return t.procedure
    .input(method.input)
    .output(method.output)
    .query(({ ctx, input }) => answer(method, ctx, input as z.output<Input>) as never)
}

export const dashboardMutation = <Input extends ZodTypeAny, Output extends ZodTypeAny>(
  method: DashboardMethod<Input, Output>,
) => {
  if (method.kind !== DASHBOARD_METHOD_KINDS.MUTATION) {
    throw new Error(`${method.name} is not a mutation`)
  }
  return t.procedure
    .input(method.input)
    .output(method.output)
    .mutation(({ ctx, input }) => answer(method, ctx, input as z.output<Input>) as never)
}

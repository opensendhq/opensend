import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_AUTHORIZATION_HEADER,
  DASHBOARD_BODY_METHODS,
  DASHBOARD_LOG_SCOPE,
} from '#api/constants/dashboard'
import {
  DASHBOARD_RESEND_ERRORS,
  DASHBOARD_RESEND_JSON_MESSAGE,
  DASHBOARD_RESEND_REPLAYED_HEADER,
  dashboardResendMissing,
} from '#api/constants/dashboard-resend'
import { DASHBOARD_ERROR_CODES, DASHBOARD_IMPORT_RESOURCES } from '#api/constants/dashboard-sets'
import { dashboardErrorOf, unauthorized } from '#api/lib/dashboard/errors'
import { importedIdOf } from '#api/lib/dashboard/import-refs'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import {
  DashboardResendError,
  DashboardResendMade,
  resendFault,
  resendFaultOf,
} from '#api/lib/dashboard/resend-faults'
import { templateIdNamed } from '#api/lib/dashboard/resend-shared'
import { createLog } from '#api/lib/log'
import type { DashboardResendRoute } from '#api/types/interfaces/dashboard-resend'
import type { DashboardHonoEnv } from '#api/types/types/dashboard'
import { Hono, type Context } from 'hono'

const log = createLog(DASHBOARD_LOG_SCOPE)

const bodyOf = async (c: Context<DashboardHonoEnv>): Promise<unknown> => {
  if (!DASHBOARD_BODY_METHODS.includes(c.req.method)) return undefined
  const text = await c.req.text()
  if (!text.trim()) return undefined
  try {
    return JSON.parse(text) as unknown
  } catch {
    throw resendFault(DASHBOARD_RESEND_ERRORS.VALIDATION_ERROR, DASHBOARD_RESEND_JSON_MESSAGE)
  }
}

export const dashboardResendRoutes = (
  routes: readonly DashboardResendRoute[],
): Hono<DashboardHonoEnv> => {
  const app = new Hono<DashboardHonoEnv>()
  for (const route of routes) {
    const path = route.path.slice(API_PATHS.DASHBOARD_RESEND.length) || API_PATHS.ROOT
    app.on(route.verb, path, async (c) => {
      const context = c.get('context')
      if (!context) throw unauthorized()
      const replayed = (): void => c.header(DASHBOARD_RESEND_REPLAYED_HEADER, String(true))
      const answer = await route.answer(
        {
          body: await bodyOf(c),
          query: c.req.query(),
          queries: c.req.queries(),
          params: c.req.param(),
          headers: c.req.raw.headers,
          now: context.ports.now(),
          local: async (kind, id) =>
            (await importedIdOf(context.store, context.actor.workspaceId, kind, id)) ??
            (kind === DASHBOARD_IMPORT_RESOURCES.TEMPLATES
              ? templateIdNamed(context.store, context.actor.workspaceId, id)
              : id),
        },
        (input, run) =>
          runDashboardMethod(
            run ? { ...route.method, run } : route.method,
            { ...context, replayed },
            input,
          ),
      )
      return answer instanceof DashboardResendMade
        ? c.json(answer.body, 201)
        : c.json(answer as object)
    })
  }
  app.all('*', (c) => {
    const missing = resendFault(
      DASHBOARD_RESEND_ERRORS.NOT_FOUND,
      dashboardResendMissing(c.req.method, c.req.path.slice(API_PATHS.DASHBOARD_RESEND.length)),
    )
    return c.json(resendFaultOf(missing, true), 404)
  })
  app.onError((cause, c) => {
    if (cause instanceof Response) return cause
    const internal =
      !(cause instanceof DashboardResendError) &&
      dashboardErrorOf(cause).kind === DASHBOARD_ERROR_CODES.INTERNAL_ERROR
    if (internal) log.error('handler_failed', { cause })
    const fault = resendFaultOf(cause, c.req.header(DASHBOARD_AUTHORIZATION_HEADER) !== undefined)
    return c.json(fault, fault.statusCode as never)
  })
  return app
}

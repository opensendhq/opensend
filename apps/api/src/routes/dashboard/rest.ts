import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_BODY_METHODS,
  DASHBOARD_CONTENT_TYPE_HEADER,
  DASHBOARD_JSON_TYPE,
} from '#api/constants/dashboard'
import {
  DASHBOARD_IDEMPOTENCY_FIELD,
  DASHBOARD_IDEMPOTENCY_HEADER,
} from '#api/constants/dashboard-emails'
import { refused } from '#api/lib/dashboard/errors'
import { runDashboardMethod } from '#api/lib/dashboard/method'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type { DashboardHonoEnv } from '#api/types/types/dashboard'
import { Hono, type Context } from 'hono'

const bodyOf = async (c: Context<DashboardHonoEnv>): Promise<Record<string, unknown>> => {
  if (!DASHBOARD_BODY_METHODS.includes(c.req.method)) return {}
  const type = c.req.header(DASHBOARD_CONTENT_TYPE_HEADER) ?? ''
  const text = await c.req.text()
  if (!text.trim()) return {}
  if (!type.includes(DASHBOARD_JSON_TYPE)) throw refused(DASHBOARD_REFUSALS.BODY_INVALID)
  try {
    const parsed: unknown = JSON.parse(text)
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw refused(DASHBOARD_REFUSALS.BODY_INVALID)
    }
    return parsed as Record<string, unknown>
  } catch {
    throw refused(DASHBOARD_REFUSALS.BODY_INVALID)
  }
}

export const dashboardRestRoutes = (methods: readonly DashboardMethod[]): Hono<DashboardHonoEnv> => {
  const app = new Hono<DashboardHonoEnv>()
  for (const method of methods) {
    const path = method.http.path.slice(API_PATHS.DASHBOARD.length) || API_PATHS.ROOT
    app.on(method.http.method, path, async (c) => {
      const key = c.req.header(DASHBOARD_IDEMPOTENCY_HEADER)
      const input = {
        ...(await bodyOf(c)),
        ...(key ? { [DASHBOARD_IDEMPOTENCY_FIELD]: key } : {}),
        ...c.req.query(),
        ...c.req.param(),
      }
      return c.json(await runDashboardMethod(method, c.get('context'), input))
    })
  }
  return app
}

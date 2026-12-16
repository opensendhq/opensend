import { DASHBOARD_CONTENT_TYPE_HEADER } from '#api/constants/dashboard'
import {
  DASHBOARD_FRAMES_HEADER,
  DASHBOARD_HTML_TYPE,
  DASHBOARD_NO_FRAMES,
  DASHBOARD_NO_SNIFF,
  DASHBOARD_NO_SNIFF_HEADER,
  DASHBOARD_SECURE_PROTOCOL,
  DASHBOARD_TRANSPORT_SECURITY,
  DASHBOARD_TRANSPORT_SECURITY_HEADER,
} from '#api/constants/dashboard-headers'
import type { DashboardHonoEnv } from '#api/types/types/dashboard'
import type { MiddlewareHandler } from 'hono'

const withHeader = (response: Response, name: string, value: string): Response => {
  try {
    response.headers.set(name, value)
    return response
  } catch {
    const copy = new Response(response.body, response)
    copy.headers.set(name, value)
    return copy
  }
}

export const securityHeaders: MiddlewareHandler<DashboardHonoEnv> = async (c, next) => {
  await next()
  let response = withHeader(c.res, DASHBOARD_NO_SNIFF_HEADER, DASHBOARD_NO_SNIFF)
  if (new URL(c.req.url).protocol === DASHBOARD_SECURE_PROTOCOL) {
    response = withHeader(response, DASHBOARD_TRANSPORT_SECURITY_HEADER, DASHBOARD_TRANSPORT_SECURITY)
  }
  const html = response.headers.get(DASHBOARD_CONTENT_TYPE_HEADER)?.startsWith(DASHBOARD_HTML_TYPE) === true
  if (html && !response.headers.has(DASHBOARD_FRAMES_HEADER)) {
    response = withHeader(response, DASHBOARD_FRAMES_HEADER, DASHBOARD_NO_FRAMES)
  }
  c.res = response
}

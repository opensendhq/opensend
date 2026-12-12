import {
  WEB_WORKER_APP_ROBOTS,
  WEB_WORKER_ASSETS,
  WEB_WORKER_DASHBOARD_PATHS,
  WEB_WORKER_FILE,
  WEB_WORKER_FOUND_STATUS,
  WEB_WORKER_METHODS,
  WEB_WORKER_MISSING_STATUS,
  WEB_WORKER_MOVED,
  WEB_WORKER_MOVED_STATUS,
  WEB_WORKER_TEXT_TYPE,
} from '@repo/app/constants/web-worker'
import type { WebWorker, WebWorkerEnv } from '@repo/app/types/interfaces/web-worker'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_SITE_URL } from '@repo/api/constants/product-config'

const under = (pathname: string, path: string): boolean =>
  pathname === path || pathname.startsWith(`${path}/`)

const ofTheDashboard = (pathname: string): boolean =>
  pathname === APP_PATHS.DASHBOARD || WEB_WORKER_DASHBOARD_PATHS.some((path) => under(pathname, path))

const dashboardWorker: WebWorker = {
  async fetch(request: Request, env: WebWorkerEnv): Promise<Response> {
    const url = new URL(request.url)
    if (!WEB_WORKER_METHODS.includes(request.method) || url.pathname.startsWith(WEB_WORKER_ASSETS)) {
      return new Response(null, { status: WEB_WORKER_MISSING_STATUS })
    }
    if (url.pathname === APP_PATHS.ROBOTS) {
      return new Response(WEB_WORKER_APP_ROBOTS, { headers: { 'content-type': WEB_WORKER_TEXT_TYPE } })
    }
    const moved = WEB_WORKER_MOVED[url.pathname]
    if (moved) {
      url.pathname = moved
      return Response.redirect(url.toString(), WEB_WORKER_MOVED_STATUS)
    }
    if (under(url.pathname, APP_PATHS.DASHBOARD_LEGACY)) {
      url.pathname = url.pathname.slice(APP_PATHS.DASHBOARD_LEGACY.length) || APP_PATHS.DASHBOARD
      return Response.redirect(url.toString(), WEB_WORKER_MOVED_STATUS)
    }
    if (WEB_WORKER_FILE.test(url.pathname) || !ofTheDashboard(url.pathname)) {
      return Response.redirect(
        `${PRODUCT_SITE_URL}${url.pathname}${url.search}`,
        WEB_WORKER_FOUND_STATUS,
      )
    }
    url.pathname = APP_PATHS.HOME
    url.search = ''
    return env.ASSETS.fetch(new Request(url, { method: request.method, headers: request.headers }))
  },
}

export { dashboardWorker as default }

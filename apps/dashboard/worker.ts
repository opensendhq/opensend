import {
  WEB_WORKER_ASSETS,
  WEB_WORKER_DASHBOARD_PATHS,
  WEB_WORKER_FOUND_STATUS,
  WEB_WORKER_METHODS,
  WEB_WORKER_MISSING_STATUS,
  WEB_WORKER_MOVED,
  WEB_WORKER_MOVED_STATUS,
} from '@repo/app/constants/web-worker'
import type { WebWorker, WebWorkerEnv } from '@repo/app/types/interfaces/web-worker'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_SITE_URL } from '@repo/api/constants/product-config'

const ofTheDashboard = (pathname: string): boolean =>
  WEB_WORKER_DASHBOARD_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))

const dashboardWorker: WebWorker = {
  async fetch(request: Request, env: WebWorkerEnv): Promise<Response> {
    const url = new URL(request.url)
    if (!WEB_WORKER_METHODS.includes(request.method) || url.pathname.startsWith(WEB_WORKER_ASSETS)) {
      return new Response(null, { status: WEB_WORKER_MISSING_STATUS })
    }
    const moved = WEB_WORKER_MOVED[url.pathname]
    if (moved) {
      url.pathname = moved
      return Response.redirect(url.toString(), WEB_WORKER_MOVED_STATUS)
    }
    if (!ofTheDashboard(url.pathname)) {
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

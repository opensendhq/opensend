import {
  WEB_WORKER_APP_PATHS,
  WEB_WORKER_ASSETS,
  WEB_WORKER_FOUND_STATUS,
  WEB_WORKER_HANDOVER_PATHS,
  WEB_WORKER_METHODS,
  WEB_WORKER_MISSING_STATUS,
  WEB_WORKER_MOVED,
  WEB_WORKER_SHELL,
} from '@repo/app/constants/web-worker'
import type { WebWorker, WebWorkerEnv } from '@repo/app/types/interfaces/web-worker'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import {
  PRODUCT_APP_URL,
  PRODUCT_SITE_URL,
  PRODUCT_STATUS_URL,
} from '@repo/api/constants/product-config'
import { SECURITY_TXT_TYPE, securityTxt } from '@repo/api/constants/security-txt'

const under = (pathname: string, path: string): boolean =>
  pathname === path || pathname.startsWith(`${path}/`)

const ofTheApp = (pathname: string): boolean =>
  WEB_WORKER_APP_PATHS.some((path) => under(pathname, path))

const appPathOf = (pathname: string): string | null => {
  if (under(pathname, APP_PATHS.DASHBOARD_LEGACY)) {
    return pathname.slice(APP_PATHS.DASHBOARD_LEGACY.length) || APP_PATHS.DASHBOARD
  }
  const moved = WEB_WORKER_MOVED[pathname]
  if (moved) return moved
  return WEB_WORKER_HANDOVER_PATHS.some((path) => under(pathname, path)) ? pathname : null
}

const webWorker: WebWorker = {
  async fetch(request: Request, env: WebWorkerEnv): Promise<Response> {
    const url = new URL(request.url)
    if (!WEB_WORKER_METHODS.includes(request.method) || url.pathname.startsWith(WEB_WORKER_ASSETS)) {
      return new Response(null, { status: WEB_WORKER_MISSING_STATUS })
    }
    if (url.pathname === APP_PATHS.SECURITY_TXT) {
      return new Response(securityTxt(`${PRODUCT_SITE_URL}${APP_PATHS.SECURITY_TXT}`), {
        headers: { 'content-type': SECURITY_TXT_TYPE },
      })
    }
    if (url.pathname === APP_PATHS.STATUS) {
      return Response.redirect(PRODUCT_STATUS_URL, WEB_WORKER_FOUND_STATUS)
    }
    const app = appPathOf(url.pathname)
    if (app !== null) {
      return Response.redirect(`${PRODUCT_APP_URL}${app}${url.search}`, WEB_WORKER_FOUND_STATUS)
    }
    const known = ofTheApp(url.pathname)
    url.pathname = WEB_WORKER_SHELL
    url.search = ''
    const shell = await env.ASSETS.fetch(
      new Request(url, { method: request.method, headers: request.headers }),
    )
    if (known) return shell
    return new Response(shell.body, { status: WEB_WORKER_MISSING_STATUS, headers: shell.headers })
  },
}

export { webWorker as default }

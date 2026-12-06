import {
  WEB_WORKER_APP_PATHS,
  WEB_WORKER_ASSETS,
  WEB_WORKER_METHODS,
  WEB_WORKER_MISSING_STATUS,
  WEB_WORKER_MOVED,
  WEB_WORKER_MOVED_STATUS,
  WEB_WORKER_SHELL,
} from '@repo/app/constants/web-worker'
import type { WebWorker, WebWorkerEnv } from '@repo/app/types/interfaces/web-worker'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_SITE_URL } from '@repo/api/constants/product-config'
import { SECURITY_TXT_TYPE, securityTxt } from '@repo/api/constants/security-txt'

const ofTheApp = (pathname: string): boolean =>
  WEB_WORKER_APP_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))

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
    const moved = WEB_WORKER_MOVED[url.pathname]
    if (moved) {
      url.pathname = moved
      return Response.redirect(url.toString(), WEB_WORKER_MOVED_STATUS)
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

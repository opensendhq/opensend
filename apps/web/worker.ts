import {
  WEB_WORKER_APP_PATHS,
  WEB_WORKER_ASSETS,
  WEB_WORKER_METHODS,
  WEB_WORKER_MISSING_STATUS,
  WEB_WORKER_SHELL,
} from '@repo/app/constants/web-worker'
import type { WebWorker, WebWorkerEnv } from '@repo/app/types/interfaces/web-worker'

const ofTheApp = (pathname: string): boolean =>
  WEB_WORKER_APP_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))

const webWorker: WebWorker = {
  async fetch(request: Request, env: WebWorkerEnv): Promise<Response> {
    const url = new URL(request.url)
    if (!WEB_WORKER_METHODS.includes(request.method) || url.pathname.startsWith(WEB_WORKER_ASSETS)) {
      return new Response(null, { status: WEB_WORKER_MISSING_STATUS })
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

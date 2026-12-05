import {
  WEB_WORKER_ASSETS,
  WEB_WORKER_METHODS,
  WEB_WORKER_SHELL,
} from '@repo/app/constants/web-worker'
import type { WebWorker, WebWorkerEnv } from '@repo/app/types/interfaces/web-worker'

const webWorker: WebWorker = {
  fetch(request: Request, env: WebWorkerEnv): Response | Promise<Response> {
    const url = new URL(request.url)
    if (!WEB_WORKER_METHODS.includes(request.method) || url.pathname.startsWith(WEB_WORKER_ASSETS)) {
      return new Response(null, { status: 404 })
    }
    url.pathname = WEB_WORKER_SHELL
    url.search = ''
    return env.ASSETS.fetch(new Request(url, { method: request.method, headers: request.headers }))
  },
}

export { webWorker as default }

import {
  ADMIN_WORKER_CACHE_HEADER,
  ADMIN_WORKER_HEADERS,
  ADMIN_WORKER_IMMUTABLE,
  ADMIN_WORKER_METHODS,
  ADMIN_WORKER_MISSING_STATUS,
  ADMIN_WORKER_REFUSED_STATUS,
  ADMIN_WORKER_ROBOTS_TXT,
  ADMIN_WORKER_ROUTES,
  ADMIN_WORKER_TEXT_HEADERS,
  ADMIN_WORKER_UNAVAILABLE_STATUS,
} from '@/constants/admin-worker'
import { ADMIN_WORKER_PATHS } from '@/constants/admin-worker-paths'
import { adminIsRoute } from '@/lib/admin-routes'
import type { AdminWorker } from '@/types/interfaces/admin-worker'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { ADMIN_ERROR_CODES } from '@repo/api/constants/admin-contract'
import { adminAccessRefusal } from '@repo/api/lib/admin/access'

const guarded = (answer: Response, pathname: string): Response => {
  const response = new Response(answer.body, answer)
  for (const [name, value] of Object.entries(ADMIN_WORKER_HEADERS)) {
    response.headers.set(name, value)
  }
  if (response.ok && pathname.startsWith(ADMIN_WORKER_PATHS.ASSETS)) {
    response.headers.set(ADMIN_WORKER_CACHE_HEADER, ADMIN_WORKER_IMMUTABLE)
  }
  return response
}

const adminWorker: AdminWorker = {
  async fetch(request, env) {
    const url = new URL(request.url)
    const { pathname } = url
    const refusal = await adminAccessRefusal(request, url.origin)
    if (refusal) {
      const status =
        refusal === ADMIN_ERROR_CODES.ADMIN_ACCESS_UNAVAILABLE
          ? ADMIN_WORKER_UNAVAILABLE_STATUS
          : ADMIN_WORKER_REFUSED_STATUS
      return guarded(new Response(null, { status }), pathname)
    }
    if (!ADMIN_WORKER_METHODS.includes(request.method)) {
      return guarded(new Response(null, { status: ADMIN_WORKER_MISSING_STATUS }), pathname)
    }
    if (pathname === ADMIN_WORKER_PATHS.ROBOTS) {
      return guarded(
        new Response(ADMIN_WORKER_ROBOTS_TXT, { headers: ADMIN_WORKER_TEXT_HEADERS }),
        pathname,
      )
    }
    const asset = await env.ASSETS.fetch(request)
    if (asset.status !== ADMIN_WORKER_MISSING_STATUS || pathname.startsWith(ADMIN_WORKER_PATHS.ASSETS)) {
      return guarded(asset, pathname)
    }
    url.pathname = ADMIN_APP_PATHS.HOME
    url.search = ''
    const shell = await env.ASSETS.fetch(
      new Request(url, { method: request.method, headers: request.headers }),
    )
    if (adminIsRoute(ADMIN_WORKER_ROUTES, pathname)) return guarded(shell, pathname)
    return guarded(
      new Response(shell.body, { status: ADMIN_WORKER_MISSING_STATUS, headers: shell.headers }),
      pathname,
    )
  },
}

export { adminWorker as default }

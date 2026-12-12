import type { AdminWorkerHeaders } from '@/types/types/admin-worker'
import { ADMIN_METHODS } from '@repo/api/constants/admin'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { valuesOf } from '@repo/api/constants/sets'

export const ADMIN_ROBOTS: string = 'noindex, nofollow'

export const ADMIN_WORKER_METHODS: string[] = [ADMIN_METHODS.GET, ADMIN_METHODS.HEAD]

export const ADMIN_WORKER_ROUTES: string[] = valuesOf(ADMIN_APP_PATHS)

export const ADMIN_WORKER_MISSING_STATUS: number = 404

export const ADMIN_WORKER_REFUSED_STATUS: number = 403

export const ADMIN_WORKER_UNAVAILABLE_STATUS: number = 503

export const ADMIN_ROUTE_TRAILING_SLASHES: RegExp = /\/+$/

export const ADMIN_ROUTE_SEPARATOR: string = '/'

export const ADMIN_ROUTE_PARAM: string = ':'

export const ADMIN_WORKER_HEADERS: AdminWorkerHeaders = {
  'X-Robots-Tag': ADMIN_ROBOTS,
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': "frame-ancestors 'none'; base-uri 'none'; object-src 'none'",
  'X-Frame-Options': 'DENY',
}

export const ADMIN_WORKER_CACHE_HEADER: string = 'Cache-Control'

export const ADMIN_WORKER_IMMUTABLE: string = 'public, max-age=31536000, immutable'

export const ADMIN_WORKER_ROBOTS_TXT: string = 'User-agent: *\nDisallow: /\n'

export const ADMIN_WORKER_TEXT_HEADERS: AdminWorkerHeaders = {
  'Content-Type': 'text/plain; charset=utf-8',
}

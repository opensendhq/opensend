import { ADMIN_SMOKE_PATHS } from '@/admin-smoke/admin-smoke-paths'
import {
  SMOKE_CREDENTIALS_ALLOWED,
  SMOKE_EXPOSED_HEADER,
  SMOKE_HEADERS,
  SMOKE_KID_PARAM,
  SMOKE_METHODS,
  SMOKE_STATUSES,
  SMOKE_TARGETS,
  SMOKE_TOKEN_ENCODING,
  SMOKE_TOKEN_JOIN,
  SMOKE_TOKEN_KINDS,
  SMOKE_UNSIGNED_HEADER,
  SMOKE_WORKER_HEADER,
  STAND_IN_ALLOWED_HEADERS,
  STAND_IN_ALLOWED_METHODS,
  STAND_IN_COOKIE_PREFIX,
  STAND_IN_FORBIDDEN_STATUS,
  STAND_IN_JSON_TYPE,
  STAND_IN_KEY_JOIN,
  STAND_IN_NOT_FOUND,
  STAND_IN_OFFLINE,
  STAND_IN_OK_STATUS,
  STAND_IN_PAGE_BODY,
  STAND_IN_PAGE_TYPE,
  STAND_IN_PLAIN_HEADERS,
  STAND_IN_READ_METHODS,
  STAND_IN_RECORD,
  STAND_IN_REDIRECT_PARAM,
  STAND_IN_REFUSAL_JSON,
  STAND_IN_REFUSAL_TEXT,
  STAND_IN_TEXT_TYPE,
  STAND_IN_TIMED_OUT,
  STAND_IN_WORKER_BODY,
} from '@/admin-smoke/constants'
import type {
  SmokeDeps,
  SmokeErrorWithCode,
  SmokeTokenHeader,
  SmokeTokenKind,
  StandInCalls,
  StandInDns,
  StandInFlakyFetch,
  StandInSwitches,
} from '@/admin-smoke/types'
import { ADMIN_ACCESS_APPLICATION } from '@api/constants/admin-access'
import { ADMIN_ACCESS } from '@api/constants/admin-contract'

const originOf = (url: URL): string => `${url.protocol}//${url.host}`

const keyOf = (request: Request): string =>
  [request.method, request.url, ...[...request.headers].map((pair) => pair.join(STAND_IN_KEY_JOIN)).sort()].join(
    STAND_IN_KEY_JOIN,
  )

const decoded = (part: string): unknown => JSON.parse(Buffer.from(part, SMOKE_TOKEN_ENCODING).toString())

const tokenKindOf = (token: string): SmokeTokenKind => {
  const [header, payload] = token.split(SMOKE_TOKEN_JOIN)
  if ((decoded(header ?? '') as SmokeTokenHeader).alg === SMOKE_UNSIGNED_HEADER.alg) return SMOKE_TOKEN_KINDS.UNSIGNED
  const audiences = JSON.stringify(decoded(payload ?? ''))
  return audiences.includes(SMOKE_TARGETS.audience) ? SMOKE_TOKEN_KINDS.FORGED : SMOKE_TOKEN_KINDS.FOREIGN
}

const cookieToken = (request: Request): string | null => {
  const cookie = request.headers.get(SMOKE_HEADERS.COOKIE)
  return cookie?.startsWith(STAND_IN_COOKIE_PREFIX) ? cookie.slice(STAND_IN_COOKIE_PREFIX.length) : null
}

export const standIn = (switches: StandInSwitches): SmokeDeps['fetch'] => {
  let preflights = 0
  const answered = new Map<string, number>()
  const openFirst = (request: Request): boolean => {
    const count = (answered.get(keyOf(request)) ?? 0) + 1
    answered.set(keyOf(request), count)
    return count <= (switches.openFirstAnswers ?? 0)
  }
  const preflight = (request: Request): Response => {
    preflights += 1
    const stale = preflights <= (switches.staleWorkerPreflights ?? 0)
    const asked = request.headers.get(SMOKE_HEADERS.ORIGIN)
    const headers = new Headers({ [SMOKE_WORKER_HEADER]: SMOKE_TARGETS.worker })
    const allowed = switches.workerAnyOrigin ? asked : asked === SMOKE_TARGETS.panelOrigin ? asked : null
    const origin = switches.workerOrigin ?? allowed
    if (origin) headers.set(SMOKE_HEADERS.ALLOW_ORIGIN, origin)
    if (!switches.workerNoCredentials) headers.set(SMOKE_HEADERS.ALLOW_CREDENTIALS, SMOKE_CREDENTIALS_ALLOWED)
    if (!switches.workerNoExpose) headers.set(SMOKE_HEADERS.EXPOSE_HEADERS, SMOKE_EXPOSED_HEADER)
    headers.set(SMOKE_HEADERS.ALLOW_METHODS, switches.workerNoPost ? STAND_IN_READ_METHODS : STAND_IN_ALLOWED_METHODS)
    headers.set(
      SMOKE_HEADERS.ALLOW_HEADERS,
      switches.workerNoRequestedWith || stale ? STAND_IN_PLAIN_HEADERS : STAND_IN_ALLOWED_HEADERS,
    )
    return new Response(null, { status: switches.workerPreflightStatus ?? SMOKE_STATUSES.PREFLIGHT, headers })
  }
  const worker = (request: Request): Response => {
    if (request.method === SMOKE_METHODS.OPTIONS) return preflight(request)
    return new Response(STAND_IN_WORKER_BODY, {
      status: STAND_IN_FORBIDDEN_STATUS,
      headers: {
        [SMOKE_HEADERS.CONTENT_TYPE]: STAND_IN_JSON_TYPE,
        [SMOKE_WORKER_HEADER]: SMOKE_TARGETS.worker,
        [ADMIN_ACCESS.MARK_HEADER]: ADMIN_ACCESS.REFUSED_VALUE,
      },
    })
  }
  const signIn = (url: URL): Response => {
    const location = new URL(`${switches.teamUrl ?? SMOKE_TARGETS.teamUrl}${ADMIN_SMOKE_PATHS.ACCESS_LOGIN}${url.host}`)
    location.searchParams.set(SMOKE_KID_PARAM, switches.audience ?? SMOKE_TARGETS.audience)
    location.searchParams.set(STAND_IN_REDIRECT_PARAM, url.pathname)
    return new Response(null, {
      status: switches.signInStatus ?? SMOKE_STATUSES.SIGN_IN,
      headers: { [SMOKE_HEADERS.LOCATION]: location.toString() },
    })
  }
  const refusal = (request: Request): Response => {
    const headers = new Headers({
      [SMOKE_HEADERS.CONTENT_TYPE]: switches.refusalAsJson ? STAND_IN_JSON_TYPE : STAND_IN_TEXT_TYPE,
    })
    const origin = request.headers.get(SMOKE_HEADERS.ORIGIN)
    if (!switches.refusalWithoutCors && origin) {
      headers.set(SMOKE_HEADERS.ALLOW_ORIGIN, origin)
      headers.set(SMOKE_HEADERS.ALLOW_CREDENTIALS, SMOKE_CREDENTIALS_ALLOWED)
    }
    return new Response(switches.refusalAsJson ? STAND_IN_REFUSAL_JSON : STAND_IN_REFUSAL_TEXT, {
      status: switches.refusalStatus ?? SMOKE_STATUSES.REFUSED,
      headers,
    })
  }
  const lets = (request: Request): boolean => {
    const header = request.headers.get(ADMIN_ACCESS_APPLICATION.TOKEN_HEADER)
    const cookie = cookieToken(request)
    if (cookie !== null && switches.cookieLetThrough) return true
    const token = header ?? cookie
    return token !== null && switches.tokenLetThrough !== undefined && tokenKindOf(token) === switches.tokenLetThrough
  }
  return async (request: Request): Promise<Response> => {
    const url = new URL(request.url)
    const toWorker = originOf(url) === SMOKE_TARGETS.apiOrigin
    const origin = (): Response =>
      toWorker
        ? worker(request)
        : new Response(STAND_IN_PAGE_BODY, {
            status: STAND_IN_OK_STATUS,
            headers: { [SMOKE_HEADERS.CONTENT_TYPE]: STAND_IN_PAGE_TYPE },
          })
    if ((switches.unguardedHosts ?? []).includes(originOf(url))) return origin()
    if (request.method === SMOKE_METHODS.OPTIONS) {
      if (switches.preflightBlocked) return signIn(url)
      if (!switches.preflightByAccess) return origin()
      return new Response(null, {
        status: SMOKE_STATUSES.PREFLIGHT,
        headers: {
          [SMOKE_HEADERS.ALLOW_ORIGIN]: SMOKE_TARGETS.panelOrigin,
          [SMOKE_HEADERS.ALLOW_CREDENTIALS]: SMOKE_CREDENTIALS_ALLOWED,
          [SMOKE_HEADERS.ALLOW_HEADERS]: STAND_IN_ALLOWED_HEADERS,
          [SMOKE_HEADERS.ALLOW_METHODS]: STAND_IN_ALLOWED_METHODS,
          [SMOKE_HEADERS.EXPOSE_HEADERS]: SMOKE_EXPOSED_HEADER,
        },
      })
    }
    if (openFirst(request)) return origin()
    if (toWorker && switches.unguardedPath === url.pathname) return origin()
    if (switches.unguardedMethod === request.method) return origin()
    if (lets(request)) return origin()
    if (request.headers.get(ADMIN_ACCESS.REQUESTED_WITH_HEADER) === ADMIN_ACCESS.REQUESTED_WITH_VALUE) {
      return refusal(request)
    }
    return signIn(url)
  }
}

const coded = (code: string): Error => Object.assign(new Error(code), { code } satisfies SmokeErrorWithCode)

export const standInResolve =
  (dns: StandInDns, calls: StandInCalls) =>
  async (host: string): Promise<string[]> => {
    calls.lookups.push(host)
    const asked = calls.lookups.filter((entry) => entry === host).length
    if (dns.failing.includes(host) && asked <= dns.failures) throw coded(STAND_IN_TIMED_OUT)
    if (dns.answered.includes(host)) return [STAND_IN_RECORD]
    throw coded(STAND_IN_NOT_FOUND)
  }

export const counted = (inner: SmokeDeps['fetch'], calls: StandInCalls): SmokeDeps['fetch'] => async (request) => {
  calls.fetches += 1
  return inner(request)
}

export const failingFirst = (inner: SmokeDeps['fetch'], failures: number): StandInFlakyFetch => {
  const tried = new Map<string, number>()
  const flaky: StandInFlakyFetch = {
    failed: 0,
    fetch: async (request) => {
      const count = (tried.get(keyOf(request)) ?? 0) + 1
      tried.set(keyOf(request), count)
      if (count > failures) return inner(request)
      flaky.failed += 1
      throw new Error(STAND_IN_OFFLINE)
    },
  }
  return flaky
}

export const quietDeps = (
  fetcher: SmokeDeps['fetch'],
  resolver: SmokeDeps['resolve'],
  sleeps: number[],
): SmokeDeps => ({
  fetch: fetcher,
  resolve: resolver,
  sleep: async (ms) => {
    sleeps.push(ms)
  },
  say: () => undefined,
})

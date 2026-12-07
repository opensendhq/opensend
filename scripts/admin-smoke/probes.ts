import {
  SMOKE_ACCESS_ATTEMPTS,
  SMOKE_ACCESS_COOKIE,
  SMOKE_CARRIER_LIST,
  SMOKE_CARRIERS,
  SMOKE_CHECK_KINDS,
  SMOKE_FOREIGN_AUDIENCE,
  SMOKE_FOREIGN_PREFLIGHT_ROUTES,
  SMOKE_FOREIGN_TEAM,
  SMOKE_FORGED_LIFETIME_SECONDS,
  SMOKE_FORGED_SIGNATURE,
  SMOKE_FORGED_SUBJECT,
  SMOKE_HEADERS,
  SMOKE_MS_PER_SECOND,
  SMOKE_PREFLIGHT_ATTEMPTS,
  SMOKE_PREFLIGHT_METHOD,
  SMOKE_PREFLIGHT_REQUEST_HEADERS,
  SMOKE_PREFLIGHT_ROUTES,
  SMOKE_REDIRECT,
  SMOKE_REFUSED_ROUTES,
  SMOKE_RETRIES,
  SMOKE_SIGNED_HEADER,
  SMOKE_SIGNED_OUT_ROUTES,
  SMOKE_TOKEN_ENCODING,
  SMOKE_TOKEN_JOIN,
  SMOKE_TOKEN_KIND_LIST,
  SMOKE_TOKEN_KINDS,
  SMOKE_TOKEN_ROUTES,
  SMOKE_UNSIGNED_HEADER,
  smokeHostOf,
  smokeOriginOf,
  smokeRouteId,
  smokeTokenKindOf,
} from '@/admin-smoke/constants'
import {
  foreignPreflightProblems,
  preflightProblems,
  refusalProblems,
  signInProblems,
} from '@/admin-smoke/judges'
import type {
  SmokeCarrier,
  SmokeProbe,
  SmokeProbeHead,
  SmokeRoute,
  SmokeTargets,
  SmokeTokenKind,
} from '@/admin-smoke/types'
import { ADMIN_ACCESS_APPLICATION } from '@api/constants/admin-access'
import { ADMIN_ACCESS } from '@api/constants/admin-contract'

const encoded = (value: unknown): string =>
  Buffer.from(JSON.stringify(value)).toString(SMOKE_TOKEN_ENCODING)

export const smokeToken = (kind: SmokeTokenKind, targets: SmokeTargets, nowMs: number): string => {
  const issuedAt = Math.floor(nowMs / SMOKE_MS_PER_SECOND)
  const foreign = kind === SMOKE_TOKEN_KINDS.FOREIGN
  const unsigned = kind === SMOKE_TOKEN_KINDS.UNSIGNED
  return [
    encoded(unsigned ? SMOKE_UNSIGNED_HEADER : SMOKE_SIGNED_HEADER),
    encoded({
      aud: [foreign ? SMOKE_FOREIGN_AUDIENCE : targets.audience],
      iss: foreign ? SMOKE_FOREIGN_TEAM : targets.teamUrl,
      email: SMOKE_FORGED_SUBJECT,
      sub: SMOKE_FORGED_SUBJECT,
      type: ADMIN_ACCESS_APPLICATION.TOKEN_TYPE,
      iat: issuedAt,
      exp: issuedAt + SMOKE_FORGED_LIFETIME_SECONDS,
    }),
    unsigned ? '' : SMOKE_FORGED_SIGNATURE,
  ].join(SMOKE_TOKEN_JOIN)
}

const urlOf = (route: SmokeRoute, targets: SmokeTargets): string =>
  `${smokeOriginOf(targets, route.address)}${route.path}`

const requestFor =
  (route: SmokeRoute, targets: SmokeTargets, headers: Record<string, string>) => (): Request =>
    new Request(urlOf(route, targets), { method: route.method, headers, redirect: SMOKE_REDIRECT })

const probeOf = (
  id: string,
  route: SmokeRoute,
  targets: SmokeTargets,
  preflight: boolean,
): SmokeProbeHead => ({
  id,
  host: smokeHostOf(smokeOriginOf(targets, route.address)),
  attempts: preflight ? SMOKE_PREFLIGHT_ATTEMPTS : SMOKE_ACCESS_ATTEMPTS,
  retry: preflight ? SMOKE_RETRIES.ANY_PROBLEM : SMOKE_RETRIES.FAILED_REQUEST,
})

const preflightHeaders = (origin: string): Record<string, string> => ({
  [SMOKE_HEADERS.ORIGIN]: origin,
  [SMOKE_HEADERS.REQUEST_METHOD]: SMOKE_PREFLIGHT_METHOD,
  [SMOKE_HEADERS.REQUEST_HEADERS]: SMOKE_PREFLIGHT_REQUEST_HEADERS,
})

const tokenHeaders = (carrier: SmokeCarrier, token: string): Record<string, string> =>
  carrier === SMOKE_CARRIERS.HEADER
    ? { [ADMIN_ACCESS_APPLICATION.TOKEN_HEADER]: token }
    : { [SMOKE_HEADERS.COOKIE]: `${SMOKE_ACCESS_COOKIE}=${token}` }

export const smokeProbes = (targets: SmokeTargets, nowMs: number): SmokeProbe[] => [
  ...SMOKE_PREFLIGHT_ROUTES.map((route) => ({
    ...probeOf(smokeRouteId(SMOKE_CHECK_KINDS.PREFLIGHT, route, targets), route, targets, true),
    request: requestFor(route, targets, preflightHeaders(targets.panelOrigin)),
    judge: async (response: Response) => preflightProblems(response, targets),
  })),
  ...SMOKE_FOREIGN_PREFLIGHT_ROUTES.map((route) => ({
    ...probeOf(smokeRouteId(SMOKE_CHECK_KINDS.FOREIGN_PREFLIGHT, route, targets), route, targets, false),
    request: requestFor(route, targets, preflightHeaders(targets.foreignOrigin)),
    judge: async (response: Response) => foreignPreflightProblems(response, targets),
  })),
  ...SMOKE_SIGNED_OUT_ROUTES.map((route) => ({
    ...probeOf(smokeRouteId(SMOKE_CHECK_KINDS.SIGNED_OUT, route, targets), route, targets, false),
    request: requestFor(route, targets, {}),
    judge: async (response: Response) => signInProblems(response, targets),
  })),
  ...SMOKE_REFUSED_ROUTES.map((route) => ({
    ...probeOf(smokeRouteId(SMOKE_CHECK_KINDS.REFUSED, route, targets), route, targets, false),
    request: requestFor(route, targets, {
      [SMOKE_HEADERS.ORIGIN]: targets.panelOrigin,
      [ADMIN_ACCESS.REQUESTED_WITH_HEADER]: ADMIN_ACCESS.REQUESTED_WITH_VALUE,
    }),
    judge: (response: Response) => refusalProblems(response, targets),
  })),
  ...SMOKE_TOKEN_ROUTES.flatMap((route) =>
    SMOKE_TOKEN_KIND_LIST.flatMap((kind) =>
      SMOKE_CARRIER_LIST.map((carrier) => ({
        ...probeOf(smokeRouteId(smokeTokenKindOf(kind, carrier), route, targets), route, targets, false),
        request: requestFor(route, targets, tokenHeaders(carrier, smokeToken(kind, targets, nowMs))),
        judge: async (response: Response) => signInProblems(response, targets),
      })),
    ),
  ),
]

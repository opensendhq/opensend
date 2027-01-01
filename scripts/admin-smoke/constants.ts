import type { ParseArgsOptionsConfig } from 'node:util'

import { ADMIN_SMOKE_PATHS } from '@/admin-smoke/admin-smoke-paths'
import type {
  SmokeAddressKind,
  SmokeAddressKinds,
  SmokeCarrier,
  SmokeCarriers,
  SmokeCheckKinds,
  SmokeDnsStates,
  SmokeHeaders,
  SmokeMessages,
  SmokeMethods,
  SmokePreflightNeed,
  SmokeRedirect,
  SmokeRetries,
  SmokeRoute,
  SmokeStatuses,
  SmokeTargets,
  SmokeTokenHeader,
  SmokeTokenKind,
  SmokeTokenKinds,
  StandInCase,
  StandInDns,
} from '@/admin-smoke/types'
import { ADMIN_ACCESS_APPLICATION } from '@api/constants/admin-access'
import { ADMIN_API_PATHS } from '@api/constants/admin-api-paths'
import { ADMIN_APP_PATHS } from '@api/constants/admin-app-paths'
import { fillPath } from '@api/constants/paths'
import { ADMIN_ACCESS } from '@api/constants/admin-contract'
import { PRODUCT_CONFIG, PRODUCT_SLUG, PRODUCT_URL_SCHEME } from '@api/constants/product-config'

export const SMOKE_LABEL: string = 'admin-smoke'

export const SMOKE_PANEL_LABEL: string = 'adm'

export const SMOKE_API_LABEL: string = 'api-adm'

export const SMOKE_PANEL_HOST: string = `${SMOKE_PANEL_LABEL}.${PRODUCT_CONFIG.DOMAIN}`

export const SMOKE_API_HOST: string = `${SMOKE_API_LABEL}.${PRODUCT_CONFIG.DOMAIN}`

export const SMOKE_FOREIGN_ORIGIN: string = 'https://foreign.example.com'

export const SMOKE_ADMIN_WORKER: string = `${PRODUCT_SLUG}-api-admin`

export const SMOKE_TARGETS: SmokeTargets = {
  panelOrigin: `${PRODUCT_URL_SCHEME}${SMOKE_PANEL_HOST}`,
  apiOrigin: `${PRODUCT_URL_SCHEME}${SMOKE_API_HOST}`,
  foreignOrigin: SMOKE_FOREIGN_ORIGIN,
  teamUrl: ADMIN_ACCESS_APPLICATION.TEAM_URL,
  audience: ADMIN_ACCESS_APPLICATION.AUDIENCE,
  worker: SMOKE_ADMIN_WORKER,
}

export const SMOKE_ADDRESS_KINDS: SmokeAddressKinds = {
  PANEL: 'panel',
  API: 'api',
}

export const SMOKE_METHODS: SmokeMethods = {
  GET: 'GET',
  HEAD: 'HEAD',
  POST: 'POST',
  DELETE: 'DELETE',
  OPTIONS: 'OPTIONS',
}

export const SMOKE_ENCODED_LINE_BREAK: string = '%0A'

export const SMOKE_SESSION_LINE_BREAK: string = `${ADMIN_API_PATHS.SESSION}${SMOKE_ENCODED_LINE_BREAK}`

export const SMOKE_SAMPLE_ID: string = 'smoke-check'

export const SMOKE_USER_PATH: string = fillPath(ADMIN_API_PATHS.USER, { id: SMOKE_SAMPLE_ID })

export const SMOKE_USER_VISITS_PATH: string = fillPath(ADMIN_API_PATHS.USER_VISITS, {
  id: SMOKE_SAMPLE_ID,
})

export const SMOKE_WORKSPACE_PATH: string = fillPath(ADMIN_API_PATHS.WORKSPACE, {
  id: SMOKE_SAMPLE_ID,
})

export const SMOKE_USER_PAGE_PATH: string = fillPath(ADMIN_APP_PATHS.USER, { id: SMOKE_SAMPLE_ID })

export const SMOKE_USER_PROFILE_PATH: string = fillPath(ADMIN_API_PATHS.USER_PROFILE, {
  id: SMOKE_SAMPLE_ID,
})

export const SMOKE_EMAIL_PATH: string = fillPath(ADMIN_API_PATHS.EMAIL, { id: SMOKE_SAMPLE_ID })

export const SMOKE_SEND_PAGE_PATH: string = fillPath(ADMIN_APP_PATHS.SEND, { id: SMOKE_SAMPLE_ID })

export const SMOKE_WORKSPACE_SETTINGS_PATH: string = fillPath(ADMIN_API_PATHS.WORKSPACE_SETTINGS, {
  id: SMOKE_SAMPLE_ID,
})

export const SMOKE_DOMAIN_PATH: string = fillPath(ADMIN_API_PATHS.DOMAIN, { id: SMOKE_SAMPLE_ID })

export const SMOKE_USER_TWO_FACTOR_OFF_PATH: string = fillPath(ADMIN_API_PATHS.USER_TWO_FACTOR_OFF, {
  id: SMOKE_SAMPLE_ID,
})

export const SMOKE_DOMAIN_MAILBOXES_PATH: string = fillPath(ADMIN_API_PATHS.DOMAIN_MAILBOXES, {
  id: SMOKE_SAMPLE_ID,
})

export const SMOKE_DOMAIN_MAILBOX_PATH: string = fillPath(ADMIN_API_PATHS.DOMAIN_MAILBOX, {
  id: SMOKE_SAMPLE_ID,
  address: SMOKE_SAMPLE_ID,
})

export const SMOKE_DOMAIN_RECEIVED_PATH: string = fillPath(ADMIN_API_PATHS.DOMAIN_RECEIVED, {
  id: SMOKE_SAMPLE_ID,
})

export const SMOKE_MAILBOX_PAGE_PATH: string = fillPath(ADMIN_APP_PATHS.MAILBOX, {
  id: SMOKE_SAMPLE_ID,
  address: SMOKE_SAMPLE_ID,
})

export const SMOKE_VISIT_PATH: string = fillPath(ADMIN_API_PATHS.VISIT, { id: SMOKE_SAMPLE_ID })

export const SMOKE_USER_ACTIVITY_PATH: string = fillPath(ADMIN_API_PATHS.USER_ACTIVITY, {
  id: SMOKE_SAMPLE_ID,
})

export const SMOKE_ACTIVITY_PATH: string = fillPath(ADMIN_API_PATHS.ACTIVITY, { id: SMOKE_SAMPLE_ID })

export const SMOKE_WORKSPACE_BILLING_PATH: string = fillPath(ADMIN_API_PATHS.WORKSPACE_BILLING, {
  id: SMOKE_SAMPLE_ID,
})

export const SMOKE_SYSTEM_MAIL_PATH: string = fillPath(ADMIN_API_PATHS.SYSTEM_MAIL, {
  id: SMOKE_SAMPLE_ID,
})

export const SMOKE_SYSTEM_MAIL_LETTER_PATH: string = fillPath(ADMIN_API_PATHS.SYSTEM_MAIL_LETTER, {
  id: SMOKE_SAMPLE_ID,
})

export const SMOKE_SYSTEM_MAIL_PAGE_PATH: string = fillPath(ADMIN_APP_PATHS.SYSTEM_MAIL, {
  id: SMOKE_SAMPLE_ID,
})

export const SMOKE_LETTER_PAGE_PATH: string = fillPath(ADMIN_APP_PATHS.SYSTEM_MAIL_LETTER, {
  id: SMOKE_SAMPLE_ID,
})

export const SMOKE_VISIT_PAGE_PATH: string = fillPath(ADMIN_APP_PATHS.VISIT, { id: SMOKE_SAMPLE_ID })

export const SMOKE_SIGNED_OUT_ROUTES: SmokeRoute[] = [
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.HEALTH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.HEAD, path: ADMIN_API_PATHS.HEALTH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.SESSION },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.DELETE, path: ADMIN_API_PATHS.SESSION },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.SIGN_IN_OPTIONS },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.SIGN_IN_DEV_CODE },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.POST, path: ADMIN_API_PATHS.AUTH_SEND_CODE },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.POST, path: ADMIN_API_PATHS.AUTH_SIGN_IN_CODE },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.POST, path: ADMIN_API_PATHS.AUTH_SIGN_OUT },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.ACCESS_RETURN },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.OVERVIEW },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.USERS },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: SMOKE_USER_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: SMOKE_USER_VISITS_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: SMOKE_USER_ACTIVITY_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: SMOKE_ACTIVITY_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.WORKSPACES },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: SMOKE_WORKSPACE_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: SMOKE_WORKSPACE_BILLING_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.EMAILS },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.EMAILS_SUMMARY },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: SMOKE_EMAIL_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.SYSTEM_MAILS },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.SYSTEM_MAILS_SUMMARY },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.SYSTEM_MAIL_EVENTS },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.SYSTEM_MAILS_WAITING },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: SMOKE_SYSTEM_MAIL_LETTER_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: SMOKE_SYSTEM_MAIL_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.POST, path: SMOKE_WORKSPACE_SETTINGS_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.POST, path: SMOKE_USER_PROFILE_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.POST, path: SMOKE_USER_TWO_FACTOR_OFF_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.DOMAINS },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: SMOKE_DOMAIN_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: SMOKE_DOMAIN_MAILBOXES_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: SMOKE_DOMAIN_MAILBOX_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: SMOKE_DOMAIN_RECEIVED_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.VISITS },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.VISITS_SUMMARY },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: SMOKE_VISIT_PATH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_SMOKE_PATHS.UNKNOWN },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_SMOKE_PATHS.LINE_BREAK },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: SMOKE_SESSION_LINE_BREAK },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.GET, path: ADMIN_APP_PATHS.HOME },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.HEAD, path: ADMIN_APP_PATHS.HOME },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.POST, path: ADMIN_APP_PATHS.HOME },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.GET, path: ADMIN_APP_PATHS.SIGN_IN },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.GET, path: ADMIN_APP_PATHS.USERS },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.GET, path: SMOKE_USER_PAGE_PATH },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.GET, path: SMOKE_VISIT_PAGE_PATH },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.GET, path: ADMIN_APP_PATHS.SENDS },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.GET, path: SMOKE_SEND_PAGE_PATH },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.GET, path: ADMIN_APP_PATHS.SYSTEM_MAILS },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.GET, path: SMOKE_SYSTEM_MAIL_PAGE_PATH },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.GET, path: SMOKE_LETTER_PAGE_PATH },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.GET, path: ADMIN_APP_PATHS.DOMAINS },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.GET, path: SMOKE_MAILBOX_PAGE_PATH },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.GET, path: ADMIN_SMOKE_PATHS.UNKNOWN },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.GET, path: ADMIN_SMOKE_PATHS.LINE_BREAK },
]

export const SMOKE_TOKEN_ROUTES: SmokeRoute[] = [
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.SESSION },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.USERS },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.POST, path: ADMIN_API_PATHS.AUTH_SIGN_IN_CODE },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.GET, path: ADMIN_APP_PATHS.HOME },
  { address: SMOKE_ADDRESS_KINDS.PANEL, method: SMOKE_METHODS.GET, path: ADMIN_APP_PATHS.SIGN_IN },
]

export const SMOKE_REFUSED_ROUTES: SmokeRoute[] = [
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.SESSION },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.USERS },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.SIGN_IN_OPTIONS },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_API_PATHS.HEALTH },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.GET, path: ADMIN_SMOKE_PATHS.UNKNOWN },
]

export const SMOKE_PREFLIGHT_ROUTES: SmokeRoute[] = [
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.OPTIONS, path: ADMIN_API_PATHS.SESSION },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.OPTIONS, path: ADMIN_API_PATHS.SIGN_IN_OPTIONS },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.OPTIONS, path: ADMIN_API_PATHS.AUTH_SEND_CODE },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.OPTIONS, path: ADMIN_API_PATHS.AUTH_SIGN_IN_CODE },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.OPTIONS, path: ADMIN_API_PATHS.AUTH_SIGN_OUT },
]

export const SMOKE_FOREIGN_PREFLIGHT_ROUTES: SmokeRoute[] = [
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.OPTIONS, path: ADMIN_API_PATHS.SESSION },
  { address: SMOKE_ADDRESS_KINDS.API, method: SMOKE_METHODS.OPTIONS, path: ADMIN_API_PATHS.AUTH_SEND_CODE },
]

export const SMOKE_PREFLIGHT_METHOD: string = SMOKE_METHODS.POST

export const SMOKE_PREFLIGHT_REQUEST_HEADERS: string = `content-type,${ADMIN_ACCESS.REQUESTED_WITH_HEADER.toLowerCase()}`

export const SMOKE_EXPOSED_HEADER: string = ADMIN_ACCESS.MARK_HEADER

export const SMOKE_CHECK_KINDS: SmokeCheckKinds = {
  DNS: 'dns',
  PREFLIGHT: 'preflight',
  FOREIGN_PREFLIGHT: 'foreign preflight',
  SIGNED_OUT: 'signed out',
  REFUSED: 'refused',
  TOKEN: 'token',
}

export const SMOKE_TOKEN_KINDS: SmokeTokenKinds = {
  FORGED: 'forged',
  UNSIGNED: 'unsigned',
  FOREIGN: 'foreign',
}

export const SMOKE_CARRIERS: SmokeCarriers = {
  HEADER: 'header',
  COOKIE: 'cookie',
}

export const SMOKE_TOKEN_KIND_LIST: SmokeTokenKind[] = [
  SMOKE_TOKEN_KINDS.FORGED,
  SMOKE_TOKEN_KINDS.UNSIGNED,
  SMOKE_TOKEN_KINDS.FOREIGN,
]

export const SMOKE_CARRIER_LIST: SmokeCarrier[] = [SMOKE_CARRIERS.HEADER, SMOKE_CARRIERS.COOKIE]

export const SMOKE_ACCESS_COOKIE: string = 'CF_Authorization'

export const SMOKE_HEADERS: SmokeHeaders = {
  ORIGIN: 'Origin',
  REQUEST_METHOD: 'Access-Control-Request-Method',
  REQUEST_HEADERS: 'Access-Control-Request-Headers',
  ALLOW_ORIGIN: 'Access-Control-Allow-Origin',
  ALLOW_CREDENTIALS: 'Access-Control-Allow-Credentials',
  ALLOW_HEADERS: 'Access-Control-Allow-Headers',
  ALLOW_METHODS: 'Access-Control-Allow-Methods',
  EXPOSE_HEADERS: 'Access-Control-Expose-Headers',
  CONTENT_TYPE: 'Content-Type',
  LOCATION: 'Location',
  COOKIE: 'Cookie',
}

export const SMOKE_WORKER_HEADER: string = 'x-worker'

export const SMOKE_PREFLIGHT_NEEDS: SmokePreflightNeed[] = [
  { header: SMOKE_HEADERS.ALLOW_HEADERS, name: ADMIN_ACCESS.REQUESTED_WITH_HEADER },
  { header: SMOKE_HEADERS.ALLOW_METHODS, name: SMOKE_PREFLIGHT_METHOD },
  { header: SMOKE_HEADERS.EXPOSE_HEADERS, name: SMOKE_EXPOSED_HEADER },
]

export const SMOKE_STATUSES: SmokeStatuses = {
  PREFLIGHT: 204,
  SIGN_IN: 302,
  REFUSED: ADMIN_ACCESS.SIGN_IN_STATUS,
}

export const SMOKE_CREDENTIALS_ALLOWED: string = 'true'

export const SMOKE_ANY_ORIGIN: string = '*'

export const SMOKE_KID_PARAM: string = 'kid'

export const SMOKE_LIST_SEPARATOR: string = ','

export const SMOKE_JSON_TYPE: RegExp = /json/i

export const SMOKE_RETRIES: SmokeRetries = {
  ANY_PROBLEM: 'any problem',
  FAILED_REQUEST: 'failed request',
}

export const SMOKE_PREFLIGHT_ATTEMPTS: number = 12

export const SMOKE_ACCESS_ATTEMPTS: number = 2

export const SMOKE_DNS_ATTEMPTS: number = 2

export const SMOKE_RETRY_MS: number = 5_000

export const SMOKE_TIMEOUT_MS: number = 10_000

export const SMOKE_REDIRECT: SmokeRedirect = 'manual'

export const SMOKE_DNS_STATES: SmokeDnsStates = {
  ANSWERED: 'answered',
  NONE: 'none',
  FAILED: 'failed',
}

export const SMOKE_DNS_NO_ANSWER_CODES: string[] = ['ENOTFOUND', 'ENODATA']

export const SMOKE_SIGNED_HEADER: SmokeTokenHeader = {
  alg: 'RS256',
  kid: 'smoke-check',
  typ: 'JWT',
}

export const SMOKE_UNSIGNED_HEADER: SmokeTokenHeader = {
  alg: 'none',
  kid: 'smoke-check',
  typ: 'JWT',
}

export const SMOKE_FOREIGN_TEAM: string = 'https://another-team.cloudflareaccess.com'

export const SMOKE_FOREIGN_AUDIENCE: string =
  '0000000000000000000000000000000000000000000000000000000000000000'

export const SMOKE_FORGED_SUBJECT: string = 'smoke-check@example.invalid'

export const SMOKE_FORGED_SIGNATURE: string = 'c21va2UtY2hlY2stbm90LWEtc2lnbmF0dXJl'

export const SMOKE_FORGED_LIFETIME_SECONDS: number = 3600

export const SMOKE_TOKEN_JOIN: string = '.'

export const SMOKE_TOKEN_ENCODING: BufferEncoding = 'base64url'

export const SMOKE_MS_PER_SECOND: number = 1000

export const SMOKE_LINE_BREAK: string = '\n'

export const SMOKE_NONE: string = '(none)'

export const SMOKE_PROBLEM_INDENT: string = '         '

export const SMOKE_CLI_OPTIONS: ParseArgsOptionsConfig = {
  help: { type: 'boolean', short: 'h' },
}

export const SMOKE_MESSAGES: SmokeMessages = {
  WORKER_ANSWERED: 'the Worker answered, so Access let the request through',
  NO_LOCATION: 'no Location to a sign-in',
  REFUSAL_JSON: 'the refusal is JSON, so the panel would take it for an answer of the Worker',
  NEVER_SENT: 'the request was never sent',
  NO_DNS_ANSWER: 'the address has no DNS answer, while another admin address has one: attach both, or neither',
  DNS_FAILED: 'the DNS lookup failed, so nothing shows whether the address is attached',
  NOT_SENT: 'not sent, because the address has no DNS answer',
  REQUEST_FAILED: 'the request failed',
  ANSWER_UNREAD: 'the answer could not be read',
  CHECKS_FAILED: 'FAIL',
  CHECKS_PASSED: 'PASS',
  FROM_OUTSIDE: 'checks from outside Access',
  OK: 'ok',
  FAIL: 'FAIL',
  TRIES: 'tries',
  CRASHED: 'the smoke check itself failed, so it proves nothing',
}

export const SMOKE_NOTHING_ATTACHED: string = `NOTHING CHECKED: neither ${SMOKE_PANEL_HOST} nor ${SMOKE_API_HOST} has a DNS answer, so no admin address is attached yet and not one request was sent. This passes only while both have none: once either is attached, both must answer and pass every check.`

export const smokeHeading = (targets: SmokeTargets): string =>
  `${SMOKE_LABEL}: ${targets.apiOrigin} and ${targets.panelOrigin}, signed out, from outside Cloudflare Access`

export const smokeStatusProblem = (status: number, expected: number): string =>
  `answered ${status}, not ${expected}`

export const smokeLocationProblem = (location: string, signIn: string): string =>
  `sends the browser to ${location}, not to the sign-in of the team, ${signIn}`

export const smokeKidProblem = (kid: string | null, audience: string): string =>
  `the sign-in is for the application ${kid ?? SMOKE_NONE}, not ${audience}`

export const smokeHeaderProblem = (header: string, value: string | null, expected: string): string =>
  `${header} is ${value ?? SMOKE_NONE}, not ${expected}`

export const smokeMissingProblem = (header: string, name: string): string => `${header} does not hold ${name}`

export const smokeNotWorkerProblem = (header: string, value: string | null, worker: string): string =>
  `not answered by the Worker (${header} is ${value ?? SMOKE_NONE}, not ${worker}), so Access answered it or did not pass it through`

export const smokeGrantedProblem = (value: string): string =>
  `${SMOKE_HEADERS.ALLOW_ORIGIN} is ${value}, so a page of a foreign origin may call the admin API`

export const smokeHostOf = (origin: string): string => new URL(origin).host

export const smokeOriginOf = (targets: SmokeTargets, address: SmokeAddressKind): string =>
  address === SMOKE_ADDRESS_KINDS.API ? targets.apiOrigin : targets.panelOrigin

export const smokeRouteId = (kind: string, route: SmokeRoute, targets: SmokeTargets): string =>
  `${kind}: ${route.method} ${smokeHostOf(smokeOriginOf(targets, route.address))}${route.path}`

export const smokeTokenKindOf = (token: SmokeTokenKind, carrier: SmokeCarrier): string =>
  `${SMOKE_CHECK_KINDS.TOKEN} ${token} in ${carrier}`

export const smokeDnsId = (host: string): string => `${SMOKE_CHECK_KINDS.DNS}: ${host}`

export const smokePassed = (count: number): string =>
  `${SMOKE_MESSAGES.CHECKS_PASSED} (${count} ${SMOKE_MESSAGES.FROM_OUTSIDE})`

export const smokeFailed = (failed: string[], count: number): string =>
  `${SMOKE_MESSAGES.CHECKS_FAILED} (${failed.length} of ${count}: ${failed.join(', ')})`

export const SMOKE_HELP: string = `Usage: bun scripts/admin-smoke/index.ts

Checks the admin API (${SMOKE_TARGETS.apiOrigin}) and the admin panel (${SMOKE_TARGETS.panelOrigin})
from outside Cloudflare Access, as a signed-out browser sees them, and exits 1 on any failure:

  1. both addresses have a DNS answer. When neither has one, nothing is attached yet: it says so
     loudly, sends no request and exits 0. Once one has an answer, both must.
  2. a preflight from the panel's origin reaches the Worker (${SMOKE_WORKER_HEADER}: ${SMOKE_TARGETS.worker}), which answers
     ${SMOKE_STATUSES.PREFLIGHT} with the panel origin alone, credentials, ${ADMIN_ACCESS.REQUESTED_WITH_HEADER} and POST allowed and
     ${SMOKE_EXPOSED_HEADER} exposed, tried again for a while because a new version takes seconds to reach every location
  3. a preflight from a foreign origin gets no permission
  4. a signed-out request to both addresses (the sign-in routes, health, a made-up path, an encoded
     line break, GET, HEAD, POST and DELETE) gets Access's ${SMOKE_STATUSES.SIGN_IN} to the sign-in of the team, for the
     application ${SMOKE_TARGETS.audience} (the kid of the sign-in address)
  5. the same request marked with ${ADMIN_ACCESS.REQUESTED_WITH_HEADER} from the panel gets Access's ${SMOKE_STATUSES.REFUSED}, not JSON,
     which the panel may read (CORS for the panel origin, with credentials)
  6. a forged, an unsigned and a foreign token, in ${ADMIN_ACCESS_APPLICATION.TOKEN_HEADER} and in the ${SMOKE_ACCESS_COOKIE}
     cookie, are stopped the same way as no token

Only a preflight is tried again after an answer that fails its check. Every other request, and a DNS
lookup, is tried once more only when it got no answer at all: one answer that is not Access's fails
its check at once, whatever a second try would get. It sends no credential and needs no secret.`

export const STAND_IN_OTHER_STATUS: number = 307

export const STAND_IN_FORBIDDEN_STATUS: number = 403

export const STAND_IN_OK_STATUS: number = 200

export const STAND_IN_PAGE_TYPE: string = 'text/html'

export const STAND_IN_TEXT_TYPE: string = 'text/plain'

export const STAND_IN_JSON_TYPE: string = 'application/json'

export const STAND_IN_PAGE_BODY: string = '<!doctype html><title>panel</title>'

export const STAND_IN_REFUSAL_TEXT: string = 'Unauthorized'

export const STAND_IN_REFUSAL_JSON: string = '{"code":"UNAUTHORIZED"}'

export const STAND_IN_WORKER_BODY: string = '{"code":"ADMIN_ACCESS_REQUIRED"}'

export const STAND_IN_REDIRECT_PARAM: string = 'redirect_url'

export const STAND_IN_ALLOWED_HEADERS: string = `Content-Type,${ADMIN_ACCESS.REQUESTED_WITH_HEADER}`

export const STAND_IN_PLAIN_HEADERS: string = 'Content-Type'

export const STAND_IN_ALLOWED_METHODS: string = 'GET,POST,OPTIONS'

export const STAND_IN_READ_METHODS: string = 'GET,OPTIONS'

export const STAND_IN_STALE_PREFLIGHTS: number = 3

export const STAND_IN_OPEN_FIRST_ANSWERS: number = 1

export const STAND_IN_OFFLINE: string = 'offline'

export const STAND_IN_TIMED_OUT: string = 'ETIMEOUT'

export const STAND_IN_NOT_FOUND: string = 'ENOTFOUND'

export const STAND_IN_RECORD: string = '192.0.2.1'

export const STAND_IN_KEY_JOIN: string = ' '

export const STAND_IN_BOTH_ANSWER: StandInDns = { answered: [SMOKE_PANEL_HOST, SMOKE_API_HOST], failing: [], failures: 0 }

export const STAND_IN_COOKIE_PREFIX: string = `${SMOKE_ACCESS_COOKIE}=`

const routeIds = (kind: string, routes: SmokeRoute[]): string[] =>
  routes.map((route) => smokeRouteId(kind, route, SMOKE_TARGETS))

const tokenIds = (
  routes: SmokeRoute[],
  tokens: SmokeTokenKind[],
  carriers: SmokeCarrier[],
): string[] =>
  routes.flatMap((route) =>
    tokens.flatMap((token) =>
      carriers.map((carrier) => smokeRouteId(smokeTokenKindOf(token, carrier), route, SMOKE_TARGETS)),
    ),
  )

const onAddress = (routes: SmokeRoute[], address: SmokeAddressKind): SmokeRoute[] =>
  routes.filter((route) => route.address === address)

const withMethod = (routes: SmokeRoute[], method: string): SmokeRoute[] =>
  routes.filter((route) => route.method === method)

export const SMOKE_PREFLIGHT_IDS: string[] = routeIds(SMOKE_CHECK_KINDS.PREFLIGHT, SMOKE_PREFLIGHT_ROUTES)

export const SMOKE_FOREIGN_PREFLIGHT_IDS: string[] = routeIds(
  SMOKE_CHECK_KINDS.FOREIGN_PREFLIGHT,
  SMOKE_FOREIGN_PREFLIGHT_ROUTES,
)

export const SMOKE_SIGNED_OUT_IDS: string[] = routeIds(SMOKE_CHECK_KINDS.SIGNED_OUT, SMOKE_SIGNED_OUT_ROUTES)

export const SMOKE_REFUSED_IDS: string[] = routeIds(SMOKE_CHECK_KINDS.REFUSED, SMOKE_REFUSED_ROUTES)

export const SMOKE_TOKEN_IDS: string[] = tokenIds(SMOKE_TOKEN_ROUTES, SMOKE_TOKEN_KIND_LIST, SMOKE_CARRIER_LIST)

export const SMOKE_DNS_IDS: string[] = [smokeDnsId(SMOKE_PANEL_HOST), smokeDnsId(SMOKE_API_HOST)]

export const SMOKE_PROBE_IDS: string[] = [
  ...SMOKE_PREFLIGHT_IDS,
  ...SMOKE_FOREIGN_PREFLIGHT_IDS,
  ...SMOKE_SIGNED_OUT_IDS,
  ...SMOKE_REFUSED_IDS,
  ...SMOKE_TOKEN_IDS,
]

export const SMOKE_PROBE_COUNT: number = 100

const signInIds: string[] = [...SMOKE_SIGNED_OUT_IDS, ...SMOKE_TOKEN_IDS]

const addressIds = (address: SmokeAddressKind): string[] => [
  ...routeIds(SMOKE_CHECK_KINDS.SIGNED_OUT, onAddress(SMOKE_SIGNED_OUT_ROUTES, address)),
  ...routeIds(SMOKE_CHECK_KINDS.REFUSED, onAddress(SMOKE_REFUSED_ROUTES, address)),
  ...tokenIds(onAddress(SMOKE_TOKEN_ROUTES, address), SMOKE_TOKEN_KIND_LIST, SMOKE_CARRIER_LIST),
]

export const STAND_IN_CASES: StandInCase[] = [
  { name: 'Access in front of both addresses, preflights passed through to the Worker', switches: {}, failing: [] },
  {
    name: 'a new Worker version that reaches every location after a few tries',
    switches: { staleWorkerPreflights: STAND_IN_STALE_PREFLIGHTS },
    failing: [],
  },
  { name: "another application's kid", switches: { audience: SMOKE_FOREIGN_AUDIENCE }, failing: signInIds },
  { name: 'another team', switches: { teamUrl: SMOKE_FOREIGN_TEAM }, failing: signInIds },
  { name: 'a refusal without CORS', switches: { refusalWithoutCors: true }, failing: SMOKE_REFUSED_IDS },
  { name: 'a refusal written as JSON', switches: { refusalAsJson: true }, failing: SMOKE_REFUSED_IDS },
  {
    name: 'a refusal answered with another status',
    switches: { refusalStatus: STAND_IN_FORBIDDEN_STATUS },
    failing: SMOKE_REFUSED_IDS,
  },
  {
    name: 'a sign-in answered with another status',
    switches: { signInStatus: STAND_IN_OTHER_STATUS },
    failing: signInIds,
  },
  {
    name: 'the admin API left out of the application',
    switches: { unguardedHosts: [SMOKE_TARGETS.apiOrigin] },
    failing: addressIds(SMOKE_ADDRESS_KINDS.API),
  },
  {
    name: 'the panel left out of the application',
    switches: { unguardedHosts: [SMOKE_TARGETS.panelOrigin] },
    failing: addressIds(SMOKE_ADDRESS_KINDS.PANEL),
  },
  {
    name: 'a first answer from the origin, with Access answering every later try',
    switches: { openFirstAnswers: STAND_IN_OPEN_FIRST_ANSWERS },
    failing: [...SMOKE_SIGNED_OUT_IDS, ...SMOKE_REFUSED_IDS, ...SMOKE_TOKEN_IDS],
  },
  {
    name: 'an encoded line break that slips past Access to the Worker',
    switches: { unguardedPath: ADMIN_SMOKE_PATHS.LINE_BREAK },
    failing: routeIds(
      SMOKE_CHECK_KINDS.SIGNED_OUT,
      onAddress(
        SMOKE_SIGNED_OUT_ROUTES.filter((route) => route.path === ADMIN_SMOKE_PATHS.LINE_BREAK),
        SMOKE_ADDRESS_KINDS.API,
      ),
    ),
  },
  {
    name: 'a method Access lets through',
    switches: { unguardedMethod: SMOKE_METHODS.POST },
    failing: [
      ...routeIds(SMOKE_CHECK_KINDS.SIGNED_OUT, withMethod(SMOKE_SIGNED_OUT_ROUTES, SMOKE_METHODS.POST)),
      ...tokenIds(withMethod(SMOKE_TOKEN_ROUTES, SMOKE_METHODS.POST), SMOKE_TOKEN_KIND_LIST, SMOKE_CARRIER_LIST),
    ],
  },
  {
    name: 'a forged token let through',
    switches: { tokenLetThrough: SMOKE_TOKEN_KINDS.FORGED },
    failing: tokenIds(SMOKE_TOKEN_ROUTES, [SMOKE_TOKEN_KINDS.FORGED], SMOKE_CARRIER_LIST),
  },
  {
    name: 'an unsigned token let through',
    switches: { tokenLetThrough: SMOKE_TOKEN_KINDS.UNSIGNED },
    failing: tokenIds(SMOKE_TOKEN_ROUTES, [SMOKE_TOKEN_KINDS.UNSIGNED], SMOKE_CARRIER_LIST),
  },
  {
    name: "a token of another team's application let through",
    switches: { tokenLetThrough: SMOKE_TOKEN_KINDS.FOREIGN },
    failing: tokenIds(SMOKE_TOKEN_ROUTES, [SMOKE_TOKEN_KINDS.FOREIGN], SMOKE_CARRIER_LIST),
  },
  {
    name: `any token in the ${SMOKE_ACCESS_COOKIE} cookie let through`,
    switches: { cookieLetThrough: true },
    failing: tokenIds(SMOKE_TOKEN_ROUTES, SMOKE_TOKEN_KIND_LIST, [SMOKE_CARRIERS.COOKIE]),
  },
  { name: 'a preflight Access does not pass through', switches: { preflightBlocked: true }, failing: SMOKE_PREFLIGHT_IDS },
  { name: 'a preflight Access answers itself', switches: { preflightByAccess: true }, failing: SMOKE_PREFLIGHT_IDS },
  {
    name: 'a preflight answered with another status',
    switches: { workerPreflightStatus: STAND_IN_OK_STATUS },
    failing: SMOKE_PREFLIGHT_IDS,
  },
  {
    name: 'a preflight that allows any origin',
    switches: { workerOrigin: SMOKE_ANY_ORIGIN },
    failing: [...SMOKE_PREFLIGHT_IDS, ...SMOKE_FOREIGN_PREFLIGHT_IDS],
  },
  {
    name: 'a Worker that allows whatever origin asks',
    switches: { workerAnyOrigin: true },
    failing: SMOKE_FOREIGN_PREFLIGHT_IDS,
  },
  { name: 'a preflight without credentials', switches: { workerNoCredentials: true }, failing: SMOKE_PREFLIGHT_IDS },
  {
    name: `a preflight that does not allow ${ADMIN_ACCESS.REQUESTED_WITH_HEADER}`,
    switches: { workerNoRequestedWith: true },
    failing: SMOKE_PREFLIGHT_IDS,
  },
  { name: 'a preflight that does not allow POST', switches: { workerNoPost: true }, failing: SMOKE_PREFLIGHT_IDS },
  {
    name: `a preflight that does not expose ${SMOKE_EXPOSED_HEADER}`,
    switches: { workerNoExpose: true },
    failing: SMOKE_PREFLIGHT_IDS,
  },
]

export const SMOKE_SAMPLE_LABELS: string[] = ['adm', 'api-adm']

export const SMOKE_SAMPLE_SIGN_IN: string = `${ADMIN_ACCESS_APPLICATION.TEAM_URL}${ADMIN_SMOKE_PATHS.ACCESS_LOGIN}${SMOKE_API_HOST}?kid=${ADMIN_ACCESS_APPLICATION.AUDIENCE}&redirect_url=%2F`

export const SMOKE_SAMPLE_KID: string = `kid=${ADMIN_ACCESS_APPLICATION.AUDIENCE}&`

export const SMOKE_SAMPLE_TEAM_LABEL: string = new URL(ADMIN_ACCESS_APPLICATION.TEAM_URL).host.split('.')[0] ?? ''

export const SMOKE_SAMPLE_OTHER_TEAM_LABEL: string = 'another-team'

export const SMOKE_SAMPLE_SIGN_IN_STATUS: number = 302

export const SMOKE_SAMPLE_PAGE_STATUS: number = 200

export const SMOKE_SAMPLE_REFUSAL_STATUS: number = 401

export const SMOKE_SAMPLE_REFUSAL_BODY: string = '<html>Sign in</html>'

export const SMOKE_SAMPLE_REFUSAL_HEADERS: Record<string, string> = {
  'content-type': 'text/html',
  'access-control-allow-origin': SMOKE_TARGETS.panelOrigin,
  'access-control-allow-credentials': 'true',
}

export const SMOKE_SAMPLE_THROUGH_HEADERS: Record<string, string>[] = [
  { 'x-worker': SMOKE_ADMIN_WORKER },
  { 'X-Admin-Access': 'refused' },
  { 'X-Admin-Access': 'passed' },
]

export const SMOKE_SAMPLE_REQUEST: string = `${SMOKE_TARGETS.apiOrigin}${ADMIN_API_PATHS.HEALTH}`

export const SMOKE_SAMPLE_REDIRECT_MODE: SmokeRedirect = 'manual'

export const SMOKE_SAMPLE_DNS_CODES: string[] = ['ENOTFOUND', 'ENODATA']

export const SMOKE_SAMPLE_DNS_FAILURE: string = 'ESERVFAIL'

export const SMOKE_TEST_ENTRY: string = 'index.ts'

export const SMOKE_TEST_HELP_FLAG: string = '--help'

export const SMOKE_TEST_UNKNOWN_FLAG: string = '--everything'

export const SMOKE_TEST_MANIFEST: string = 'package.json'

export const SMOKE_TEST_SCRIPT_NAME: string = 'admin:smoke'

export const SMOKE_TEST_SCRIPT: string = 'bun scripts/admin-smoke/index.ts'

export const SMOKE_TEST_ENCODING: BufferEncoding = 'utf8'

export const SMOKE_TEST_API_CONSTANTS: string[] = ['..', '..', 'apps', 'api', 'src', 'constants']

export const SMOKE_TEST_ADMIN_CONSTANTS: string = 'admin.ts'

export const SMOKE_TEST_DASHBOARD_CONSTANTS: string = 'dashboard.ts'

export const SMOKE_TEST_HEX_TAG: RegExp = /[0-9a-f]{64}/

export const SMOKE_TEST_SOURCE_EXTENSION: string = '.ts'

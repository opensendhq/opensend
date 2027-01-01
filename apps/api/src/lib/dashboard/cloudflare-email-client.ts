import { DASHBOARD_PLATFORM_UNREACHABLE } from '#api/constants/dashboard-platform'
import {
  CLOUDFLARE_EMAIL_BEARER,
  CLOUDFLARE_EMAIL_BUSY_STATUS,
  CLOUDFLARE_EMAIL_CLOSED_REASONS,
  CLOUDFLARE_EMAIL_CODE_JOIN,
  CLOUDFLARE_EMAIL_CODES,
  CLOUDFLARE_EMAIL_FAILURE_MAX,
  CLOUDFLARE_EMAIL_FORBIDDEN_STATUS,
  CLOUDFLARE_EMAIL_JSON,
  CLOUDFLARE_EMAIL_PLACE,
  CLOUDFLARE_EMAIL_REASONS,
  CLOUDFLARE_EMAIL_RETRY_MAX_SECONDS,
  CLOUDFLARE_EMAIL_SERVER_FAULT_FROM,
  CLOUDFLARE_EMAIL_SHUT_CODES,
  CLOUDFLARE_EMAIL_TIMEOUT_MS,
  CLOUDFLARE_EMAIL_TOKEN_REFUSALS,
  CLOUDFLARE_EMAIL_UNAUTHORIZED_STATUS,
  CLOUDFLARE_EMAIL_UNKNOWN_STATUSES,
  CLOUDFLARE_EMAIL_WORD,
  CLOUDFLARE_EMAIL_WORD_CODES,
  CLOUDFLARE_GLOBAL_KEY,
  cloudflareEmailAnswered,
  cloudflareEmailEventsTaken,
  cloudflareEmailNotAllowed,
  cloudflareEmailPlaceRefused,
  cloudflareEmailTokenRefused,
} from '#api/constants/cloudflare-email'
import { CLOUDFLARE_API_ORIGIN, CLOUDFLARE_EMAIL_PERMISSIONS } from '#api/constants/cloudflare-names'
import { DASHBOARD_REFUSALS } from '#api/constants/dashboard-sets'
import { busyBecause, type DashboardError, refused } from '#api/lib/dashboard/errors'
import {
  serviceAddressOf,
  serviceAnswerLost,
  serviceBaseOf,
  serviceBodyOf,
  serviceObject,
  serviceText,
  serviceWaitOf,
} from '#api/lib/dashboard/service-address'
import type {
  CloudflareEmailClientOptions,
  CloudflareEmailFailureFacts,
  CloudflareEmailFailureOptions,
  CloudflareEmailRequest,
} from '#api/types/interfaces/cloudflare-email'
import type { CloudflareEmailAsk } from '#api/types/types/cloudflare-email'

export class CloudflareEmailFailure extends Error {
  readonly status: number | null
  readonly code: string
  readonly retryAfter: number | null

  constructor({ status, code, message, retryAfter }: CloudflareEmailFailureOptions) {
    super(message.slice(0, CLOUDFLARE_EMAIL_FAILURE_MAX))
    this.name = 'CloudflareEmailFailure'
    this.status = status
    this.code = code
    this.retryAfter = retryAfter
  }
}

export const cloudflareNotAllowedCode = (permission: string): string =>
  [CLOUDFLARE_EMAIL_CODES.NOT_ALLOWED, permission].join(CLOUDFLARE_EMAIL_CODE_JOIN)

export const cloudflareEmailReasonOf = (code: string): string => {
  const [kind, ...parts] = code.split(CLOUDFLARE_EMAIL_CODE_JOIN)
  if (kind === CLOUDFLARE_EMAIL_CODES.NOT_ALLOWED) return cloudflareEmailNotAllowed(parts)
  if (kind === CLOUDFLARE_EMAIL_CODES.EVENTS_TAKEN) {
    return cloudflareEmailEventsTaken(parts.join(CLOUDFLARE_EMAIL_CODE_JOIN))
  }
  if (kind === CLOUDFLARE_EMAIL_CODES.PLACE_REFUSED) {
    return cloudflareEmailPlaceRefused(parts.join(CLOUDFLARE_EMAIL_CODE_JOIN))
  }
  return (
    CLOUDFLARE_EMAIL_REASONS[code] ??
    CLOUDFLARE_EMAIL_CLOSED_REASONS[code] ??
    cloudflareEmailAnswered(`${code}.`)
  )
}

export const cloudflareEmailRefusal = (
  code: string,
  status: number | null = null,
): CloudflareEmailFailure =>
  new CloudflareEmailFailure({
    status,
    code,
    message: cloudflareEmailReasonOf(code),
    retryAfter: null,
  })

export const cloudflareEmailSpent = (): CloudflareEmailFailure =>
  cloudflareEmailRefusal(CLOUDFLARE_EMAIL_CODES.REQUESTS, CLOUDFLARE_EMAIL_BUSY_STATUS)

const unreached = (cause: unknown): CloudflareEmailFailure =>
  new CloudflareEmailFailure({
    status: null,
    code: serviceAnswerLost(cause)
      ? CLOUDFLARE_EMAIL_CODES.NO_ANSWER
      : DASHBOARD_PLATFORM_UNREACHABLE,
    message: cause instanceof Error ? cause.message : String(cause),
    retryAfter: null,
  })

const isTokenRefused = (
  status: number,
  named: string,
  { needs }: CloudflareEmailRequest,
): boolean =>
  CLOUDFLARE_EMAIL_TOKEN_REFUSALS.includes(named) ||
  status === CLOUDFLARE_EMAIL_UNAUTHORIZED_STATUS ||
  (status === CLOUDFLARE_EMAIL_FORBIDDEN_STATUS && needs === CLOUDFLARE_EMAIL_PERMISSIONS.ZONE)

const namedBy = ({ code }: Record<string, unknown>, message: string, status: number): string => {
  const [, word = ''] = CLOUDFLARE_EMAIL_WORD.exec(message) ?? []
  const said = CLOUDFLARE_EMAIL_WORD_CODES[word]
  return said ?? (typeof code === 'number' ? String(code) : `http_${status}`)
}

const refusedBy = (
  answer: Response,
  body: Record<string, unknown>,
  request: CloudflareEmailRequest,
  token: string,
): CloudflareEmailFailure => {
  const { status } = answer
  const [first] = Array.isArray(body.errors) ? body.errors : []
  const told = serviceObject(first)
  const message = serviceText(told.message).trim()
  const named = namedBy(told, message, status)
  const [, place] = CLOUDFLARE_EMAIL_PLACE.exec(message) ?? []
  const known = request.reasons?.[named] ?? CLOUDFLARE_EMAIL_CLOSED_REASONS[named]
  const retryAfter = serviceWaitOf(answer.headers, null, CLOUDFLARE_EMAIL_RETRY_MAX_SECONDS)
  if (place) {
    return cloudflareEmailRefusal(
      [CLOUDFLARE_EMAIL_CODES.PLACE_REFUSED, place].join(CLOUDFLARE_EMAIL_CODE_JOIN),
      status,
    )
  }
  if (isTokenRefused(status, named, request)) {
    if (CLOUDFLARE_GLOBAL_KEY.test(token)) {
      return cloudflareEmailRefusal(CLOUDFLARE_EMAIL_CODES.GLOBAL_KEY, status)
    }
    return new CloudflareEmailFailure({
      status,
      code: CLOUDFLARE_EMAIL_CODES.TOKEN_REFUSED,
      message: cloudflareEmailTokenRefused(request.needs),
      retryAfter: null,
    })
  }
  if (status === CLOUDFLARE_EMAIL_FORBIDDEN_STATUS && !known) {
    return cloudflareEmailRefusal(cloudflareNotAllowedCode(request.needs), status)
  }
  return new CloudflareEmailFailure({
    status,
    code: named,
    message: known ?? cloudflareEmailAnswered(message || `${named}.`),
    retryAfter,
  })
}

export const cloudflareEmailClient = (
  options: CloudflareEmailClientOptions,
): CloudflareEmailAsk => {
  const base = serviceBaseOf(options.baseUrl, CLOUDFLARE_API_ORIGIN)
  const send = options.fetcher ?? fetch
  return async (request) => {
    if (!base) throw cloudflareEmailRefusal(CLOUDFLARE_EMAIL_CODES.ADDRESS_UNSAFE)
    const carries = request.body !== undefined
    let answer: Response
    let body: Record<string, unknown>
    try {
      answer = await send(serviceAddressOf(base, request.path, request.query), {
        method: request.method,
        headers: {
          authorization: `${CLOUDFLARE_EMAIL_BEARER}${options.token}`,
          accept: CLOUDFLARE_EMAIL_JSON,
          ...(carries ? { 'content-type': CLOUDFLARE_EMAIL_JSON } : {}),
        },
        ...(carries ? { body: JSON.stringify(request.body) } : {}),
        ...(request.form ? { body: request.form } : {}),
        ...(request.alone ? { keepalive: false } : {}),
        redirect: 'manual',
        signal: AbortSignal.timeout(
          request.timeoutMs ?? options.timeoutMs ?? CLOUDFLARE_EMAIL_TIMEOUT_MS,
        ),
      })
      body = serviceObject(await serviceBodyOf(answer))
    } catch (cause) {
      throw unreached(cause)
    }
    if (!answer.ok || body.success === false) {
      throw refusedBy(answer, body, request, options.token)
    }
    return {
      status: answer.status,
      result: body.result ?? null,
      info: serviceObject(body.result_info),
    }
  }
}

export const cloudflareEmailFailureOf = (error: unknown): CloudflareEmailFailureFacts => {
  if (!(error instanceof CloudflareEmailFailure)) {
    const message = error instanceof Error ? error.message : String(error)
    return {
      status: null,
      code: DASHBOARD_PLATFORM_UNREACHABLE,
      message: message.slice(0, CLOUDFLARE_EMAIL_FAILURE_MAX),
      retryAfter: null,
      unreachable: true,
      unknown: false,
    }
  }
  const { status, code, message, retryAfter } = error
  const unanswered = code === CLOUDFLARE_EMAIL_CODES.NO_ANSWER
  const unreachable =
    unanswered ||
    code === DASHBOARD_PLATFORM_UNREACHABLE ||
    (status !== null &&
      (status === CLOUDFLARE_EMAIL_BUSY_STATUS || status >= CLOUDFLARE_EMAIL_SERVER_FAULT_FROM))
  return {
    status,
    code,
    message,
    retryAfter,
    unreachable,
    unknown:
      unanswered || (status !== null && CLOUDFLARE_EMAIL_UNKNOWN_STATUSES.includes(status)),
  }
}

export const cloudflareEmailKindOf = (error: unknown): string => {
  const [kind = ''] = cloudflareEmailFailureOf(error).code.split(CLOUDFLARE_EMAIL_CODE_JOIN)
  return kind
}

export const cloudflareEmailIsShut = (error: unknown): boolean =>
  CLOUDFLARE_EMAIL_SHUT_CODES.includes(cloudflareEmailKindOf(error))

export const cloudflareEmailUnreached = ({
  status,
  message,
}: CloudflareEmailFailureFacts): DashboardError =>
  status === CLOUDFLARE_EMAIL_BUSY_STATUS
    ? busyBecause(message)
    : refused(DASHBOARD_REFUSALS.PLATFORM_UNREACHABLE)

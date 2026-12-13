import { DASHBOARD_PLATFORM_UNREACHABLE } from '#api/constants/dashboard-platform'
import { TRAILING_SLASHES } from '#api/constants/generals'
import {
  OPEN_EMAIL_API_ORIGIN,
  OPEN_EMAIL_BEARER,
  OPEN_EMAIL_BUSY_STATUS,
  OPEN_EMAIL_CODES,
  OPEN_EMAIL_FAILURE_MAX,
  OPEN_EMAIL_JSON,
  OPEN_EMAIL_LOCAL_HOSTS,
  OPEN_EMAIL_NAME,
  OPEN_EMAIL_OK_FROM,
  OPEN_EMAIL_OK_UNDER,
  OPEN_EMAIL_REASONS,
  OPEN_EMAIL_RETRY_HEADER,
  OPEN_EMAIL_RETRY_MAX_SECONDS,
  OPEN_EMAIL_SECURE_PROTOCOL,
  OPEN_EMAIL_SERVER_FAULT_FROM,
  OPEN_EMAIL_TIMEOUT_MS,
} from '#api/constants/open-email'
import type {
  OpenEmailClientOptions,
  OpenEmailFailureFacts,
  OpenEmailFailureOptions,
  OpenEmailRequest,
} from '#api/types/interfaces/open-email'
import type { OpenEmailAsk } from '#api/types/types/open-email'

export class OpenEmailFailure extends Error {
  readonly status: number | null
  readonly code: string
  readonly retryAfter: number | null
  readonly body: Record<string, unknown>

  constructor({ status, code, message, retryAfter, body }: OpenEmailFailureOptions) {
    super(message)
    this.name = 'OpenEmailFailure'
    this.status = status
    this.code = code
    this.retryAfter = retryAfter
    this.body = body
  }
}

export const openEmailObject = (given: unknown): Record<string, unknown> =>
  typeof given === 'object' && given !== null && !Array.isArray(given)
    ? (given as Record<string, unknown>)
    : {}

export const openEmailText = (given: unknown): string => (typeof given === 'string' ? given : '')

export const openEmailReasonOf = (code: string): string =>
  OPEN_EMAIL_REASONS[code] ?? `${OPEN_EMAIL_NAME} answered ${code}.`

const unreached = (message: string): OpenEmailFailure =>
  new OpenEmailFailure({
    status: null,
    code: DASHBOARD_PLATFORM_UNREACHABLE,
    message: message.slice(0, OPEN_EMAIL_FAILURE_MAX),
    retryAfter: null,
    body: {},
  })

export const openEmailBaseOf = (given: string | null | undefined): string | null => {
  const address = (given ?? '').trim() || OPEN_EMAIL_API_ORIGIN
  if (!URL.canParse(address)) return null
  const parsed = new URL(address)
  const safe =
    parsed.protocol === OPEN_EMAIL_SECURE_PROTOCOL ||
    OPEN_EMAIL_LOCAL_HOSTS.includes(parsed.hostname.toLowerCase())
  return safe ? address.replace(TRAILING_SLASHES, '') : null
}

const secondsOf = (headers: Headers, body: Record<string, unknown>): number | null => {
  const named = Number(headers.get(OPEN_EMAIL_RETRY_HEADER) ?? Number.NaN)
  const told = typeof body.retryAfterSeconds === 'number' ? body.retryAfterSeconds : Number.NaN
  const seconds = Number.isFinite(named) ? named : told
  if (!Number.isFinite(seconds) || seconds < 0) return null
  return Math.min(Math.ceil(seconds), OPEN_EMAIL_RETRY_MAX_SECONDS)
}

const readBody = async (answer: Response): Promise<unknown> => {
  const text = await answer.text()
  if (!text) return null
  try {
    return JSON.parse(text) as unknown
  } catch {
    return null
  }
}

const addressOf = (base: string, request: OpenEmailRequest): string => {
  const url = new URL(`${base}${request.path}`)
  for (const [name, value] of Object.entries(request.query ?? {})) url.searchParams.set(name, value)
  return url.toString()
}

export const openEmailClient = (options: OpenEmailClientOptions): OpenEmailAsk => {
  const base = openEmailBaseOf(options.baseUrl)
  const send = options.fetcher ?? fetch
  return async (request) => {
    if (!base) {
      throw new OpenEmailFailure({
        status: null,
        code: OPEN_EMAIL_CODES.ADDRESS_UNSAFE,
        message: openEmailReasonOf(OPEN_EMAIL_CODES.ADDRESS_UNSAFE),
        retryAfter: null,
        body: {},
      })
    }
    const carries = request.body !== undefined
    let answer: Response
    try {
      answer = await send(addressOf(base, request), {
        method: request.method,
        headers: {
          authorization: `${OPEN_EMAIL_BEARER}${options.key}`,
          accept: OPEN_EMAIL_JSON,
          ...(carries ? { 'content-type': OPEN_EMAIL_JSON } : {}),
          ...request.headers,
        },
        ...(carries ? { body: JSON.stringify(request.body) } : {}),
        redirect: 'manual',
        signal: AbortSignal.timeout(request.timeoutMs ?? options.timeoutMs ?? OPEN_EMAIL_TIMEOUT_MS),
      })
    } catch (cause) {
      throw unreached(cause instanceof Error ? cause.message : String(cause))
    }
    const body = await readBody(answer)
    if (answer.status >= OPEN_EMAIL_OK_FROM && answer.status < OPEN_EMAIL_OK_UNDER) {
      return { status: answer.status, body }
    }
    const held = openEmailObject(body)
    const code = openEmailText(held.error) || `http_${answer.status}`
    const field = openEmailText(held.field)
    const reason = openEmailReasonOf(code)
    throw new OpenEmailFailure({
      status: answer.status,
      code,
      message: (field ? `${reason} (${field})` : reason).slice(0, OPEN_EMAIL_FAILURE_MAX),
      retryAfter: secondsOf(answer.headers, held),
      body: held,
    })
  }
}

export const openEmailFailureOf = (error: unknown): OpenEmailFailureFacts => {
  if (!(error instanceof OpenEmailFailure)) {
    const message = error instanceof Error ? error.message : String(error)
    return {
      status: null,
      code: DASHBOARD_PLATFORM_UNREACHABLE,
      message: message.slice(0, OPEN_EMAIL_FAILURE_MAX),
      retryAfter: null,
      unreachable: true,
      body: {},
    }
  }
  const { status, code, retryAfter, body } = error
  const unreachable =
    code === DASHBOARD_PLATFORM_UNREACHABLE ||
    (status !== null &&
      (status === OPEN_EMAIL_BUSY_STATUS || status >= OPEN_EMAIL_SERVER_FAULT_FROM))
  return { status, code, message: error.message, retryAfter, unreachable, body }
}

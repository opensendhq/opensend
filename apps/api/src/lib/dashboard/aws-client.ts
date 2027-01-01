import { amazonSesRegionOf } from '#api/constants/amazon-ses-names'
import {
  AWS_ANSWER_MAX_BYTES,
  AWS_BUSY_STATUS,
  AWS_CLOCK_MS,
  AWS_CLOSED,
  AWS_CODE_JOIN,
  AWS_CODES,
  AWS_CONFLICTS,
  AWS_DENIED_ACTION,
  AWS_DOMAIN,
  AWS_ERROR_HEADER,
  AWS_ERROR_STEM,
  AWS_ERROR_TAIL,
  AWS_FAILURE_MAX,
  AWS_FORBIDDEN_STATUS,
  AWS_HOST_STEMS,
  AWS_KEY_OR_REGION,
  AWS_KEY_REFUSALS,
  AWS_KEY_TEMPORARY,
  AWS_LATE,
  AWS_MISSING,
  AWS_MISSING_STATUS,
  AWS_NOT_ALLOWED,
  AWS_PACED,
  AWS_REASONS,
  AWS_RETRY_MAX_SECONDS,
  AWS_RETRY_WAITS_MS,
  AWS_ROOT_PATH,
  AWS_SERVER_FAULT_FROM,
  AWS_TEMPORARY_KEY_ID,
  AWS_THROTTLES,
  AWS_TIMEOUT_MS,
  AWS_TURNS_AGAIN,
  AWS_UNTIED,
  awsAnswered,
  awsNotAllowed,
} from '#api/constants/aws'
import { DASHBOARD_PLATFORM_UNREACHABLE } from '#api/constants/dashboard-platform'
import { awsQueryOf, awsSigned } from '#api/lib/dashboard/aws-signature'
import { awsTurns } from '#api/lib/dashboard/aws-turns'
import { awsXmlAt, awsXmlOf, awsXmlText } from '#api/lib/dashboard/aws-xml'
import { bytesWithin } from '#api/lib/dashboard/bytes-within'
import {
  serviceAnswerLost,
  serviceBaseOf,
  serviceObject,
  serviceText,
  serviceWaitOf,
} from '#api/lib/dashboard/service-address'
import type {
  AwsAnswer,
  AwsClientOptions,
  AwsFailureFacts,
  AwsFailureOptions,
  AwsKey,
  AwsRefusal,
  AwsRequest,
} from '#api/types/interfaces/aws'
import type { AwsAsk } from '#api/types/types/aws'

export class AwsFailure extends Error {
  readonly status: number | null
  readonly code: string
  readonly retryAfter: number | null

  constructor({ status, code, message, retryAfter }: AwsFailureOptions) {
    super(message.slice(0, AWS_FAILURE_MAX))
    this.name = 'AwsFailure'
    this.status = status
    this.code = code
    this.retryAfter = retryAfter
  }
}

export const awsNotAllowedCode = (action: string): string =>
  [AWS_CODES.NOT_ALLOWED, action].join(AWS_CODE_JOIN)

export const awsReasonOf = (code: string): string => {
  const [kind, ...actions] = code.split(AWS_CODE_JOIN)
  if (kind === AWS_CODES.NOT_ALLOWED) return awsNotAllowed(actions)
  return AWS_REASONS[code] ?? awsAnswered(`${code}.`)
}

export const awsRefusal = (code: string, status: number | null = null): AwsFailure =>
  new AwsFailure({ status, code, message: awsReasonOf(code), retryAfter: null })

export const awsFailureOf = (error: unknown): AwsFailureFacts => {
  if (!(error instanceof AwsFailure)) {
    const message = error instanceof Error ? error.message : String(error)
    return {
      status: null,
      code: DASHBOARD_PLATFORM_UNREACHABLE,
      message: message.slice(0, AWS_FAILURE_MAX),
      retryAfter: null,
      unreachable: true,
      unknown: false,
      throttled: false,
      missing: false,
    }
  }
  const { status, code, message, retryAfter } = error
  const throttled = status === AWS_BUSY_STATUS || AWS_THROTTLES.includes(code)
  const unanswered = code === AWS_CODES.NO_ANSWER
  const faulty = !throttled && status !== null && status >= AWS_SERVER_FAULT_FROM
  return {
    status,
    code,
    message,
    retryAfter,
    unreachable: unanswered || throttled || faulty || code === DASHBOARD_PLATFORM_UNREACHABLE,
    unknown: unanswered || faulty,
    throttled,
    missing: status === AWS_MISSING_STATUS || AWS_MISSING.includes(code),
  }
}

const unreached = (cause: unknown): AwsFailure => {
  const lost = serviceAnswerLost(cause)
  const told = cause instanceof Error ? cause.message : String(cause)
  return new AwsFailure({
    status: null,
    code: lost ? AWS_CODES.NO_ANSWER : DASHBOARD_PLATFORM_UNREACHABLE,
    message: lost ? awsReasonOf(AWS_CODES.NO_ANSWER) : told,
    retryAfter: null,
  })
}

const jsonOf = (text: string): Record<string, unknown> => {
  try {
    return serviceObject(JSON.parse(text))
  } catch {
    return {}
  }
}

const refusalIn = (answer: Response, text: string): AwsRefusal => {
  if (text.trimStart().startsWith('<')) {
    const xml = awsXmlOf(text)
    const error = awsXmlAt(xml, 'ErrorResponse', 'Error') ?? awsXmlAt(xml, 'Error')
    if (error) return { code: awsXmlText(error, 'Code'), message: awsXmlText(error, 'Message') }
  }
  const told = jsonOf(text)
  const named = answer.headers.get(AWS_ERROR_HEADER) || serviceText(told.__type || told.code)
  return {
    code: named.replace(AWS_ERROR_TAIL, '').replace(AWS_ERROR_STEM, '').trim(),
    message: serviceText(told.message || told.Message).trim(),
  }
}

const keyRefused = ({ accessKeyId, region }: AwsKey, status: number): AwsFailure => {
  const refusal = awsRefusal(AWS_CODES.KEY_REFUSED, status)
  if (AWS_TEMPORARY_KEY_ID.test(accessKeyId)) {
    return new AwsFailure({ ...refusal, message: AWS_KEY_TEMPORARY })
  }
  return amazonSesRegionOf(region)?.isOffAtFirst
    ? new AwsFailure({ ...refusal, message: AWS_KEY_OR_REGION })
    : refusal
}

const refusedBy = (
  answer: Response,
  text: string,
  request: AwsRequest,
  key: AwsKey,
): AwsFailure => {
  const { status } = answer
  const read = refusalIn(answer, text)
  const code = read.code || `http_${status}`
  const known = request.reasons?.[code]
  if (AWS_KEY_REFUSALS.includes(code)) return keyRefused(key, status)
  if (AWS_LATE.includes(code)) return awsRefusal(AWS_CODES.CLOCK_WRONG, status)
  if (AWS_CLOSED.includes(code)) return awsRefusal(AWS_CODES.REGION_CLOSED, status)
  const isRight = AWS_NOT_ALLOWED.includes(code) && !AWS_UNTIED.test(read.message)
  const shut = isRight || (status === AWS_FORBIDDEN_STATUS && !read.code)
  if (shut) {
    const [, denied = request.needs] = AWS_DENIED_ACTION.exec(read.message) ?? []
    return awsRefusal(awsNotAllowedCode(denied), status)
  }
  return new AwsFailure({
    status,
    code,
    message: known ?? awsAnswered(read.message || `${code}.`),
    retryAfter: serviceWaitOf(answer.headers, null, AWS_RETRY_MAX_SECONDS),
  })
}

const driftOf = (answer: Response, now: number): number => {
  const told = Date.parse(answer.headers.get('date') ?? '')
  return Number.isFinite(told) ? told - now : 0
}

const placeOf = (
  { key: { region }, baseUrl }: AwsClientOptions,
  { service, bucket, path = AWS_ROOT_PATH }: AwsRequest,
): [string, string] | null => {
  const own = (baseUrl ?? '').trim()
  const beside = !own && bucket ? `${bucket}.` : ''
  const origin = `https://${beside}${AWS_HOST_STEMS[service]}.${region}.${AWS_DOMAIN}`
  const base = serviceBaseOf(own, origin)
  return base ? [base, own && bucket ? `/${bucket}${path}` : path] : null
}

const isPaced = ({ service, once }: AwsRequest): boolean => AWS_PACED.includes(service) && !once

const isPassing = (error: unknown, request: AwsRequest): boolean => {
  const { throttled, code, status } = awsFailureOf(error)
  if (throttled) return !isPaced(request)
  return AWS_CONFLICTS.includes(code) || (status ?? 0) >= AWS_SERVER_FAULT_FROM
}

export const awsClient = (options: AwsClientOptions): AwsAsk => {
  const send = options.fetcher ?? fetch
  const clock = { ahead: 0 }
  const turns = awsTurns(options.wait)

  const asked = async (request: AwsRequest, corrected: boolean): Promise<AwsAnswer> => {
    const place = placeOf(options, request)
    if (!place) throw awsRefusal(AWS_CODES.ADDRESS_UNSAFE)
    const [base, path] = place
    const { service, method, query = {}, headers = {} } = request
    const url = new URL(base)
    const within = url.pathname === AWS_ROOT_PATH ? path : `${url.pathname}${path}`
    const written = awsQueryOf(query)
    const body = new TextEncoder().encode(request.body ?? '')
    const patience = AbortSignal.timeout(request.timeoutMs ?? options.timeoutMs ?? AWS_TIMEOUT_MS)
    const { ahead } = clock
    let answer: Response
    let bytes: AwsAnswer['bytes'] | null
    try {
      answer = await send(`${url.origin}${within}${written ? `?${written}` : ''}`, {
        method,
        headers: await awsSigned({
          key: options.key,
          service,
          method,
          host: url.host,
          path: within,
          query,
          headers,
          body,
          at: options.now() + ahead,
        }),
        ...(request.body === undefined ? {} : { body }),
        ...(request.alone ? { keepalive: false } : {}),
        redirect: 'manual',
        signal: request.signal ? AbortSignal.any([patience, request.signal]) : patience,
      })
      bytes = answer.body
        ? await bytesWithin(answer.body, request.room ?? AWS_ANSWER_MAX_BYTES)
        : new Uint8Array()
    } catch (cause) {
      throw unreached(cause)
    }
    if (!bytes) throw awsRefusal(AWS_CODES.TOO_LARGE, answer.status)
    if (answer.ok) return { status: answer.status, bytes }
    const failure = refusedBy(answer, new TextDecoder().decode(bytes), request, options.key)
    const doubted =
      failure.code === AWS_CODES.KEY_REFUSED || failure.code === AWS_CODES.CLOCK_WRONG
    const drift = driftOf(answer, options.now())
    if (!doubted || Math.abs(drift - ahead) < AWS_CLOCK_MS) throw failure
    if (corrected) throw awsRefusal(AWS_CODES.CLOCK_WRONG, answer.status)
    clock.ahead = drift
    return asked(request, true)
  }

  const inTurn = async (request: AwsRequest): Promise<AwsAnswer> => {
    if (!isPaced(request)) return asked(request, false)
    if (turns.isBusy()) await turns.taken()
    for (let again = 0; again < AWS_TURNS_AGAIN; again += 1) {
      try {
        return await asked(request, false)
      } catch (error) {
        if (!awsFailureOf(error).throttled || !(await turns.taken())) throw error
      }
    }
    return asked(request, false)
  }

  return async (request) => {
    const waits = request.once ? [] : AWS_RETRY_WAITS_MS
    for (const pause of waits) {
      try {
        return await inTurn(request)
      } catch (error) {
        if (!isPassing(error, request)) throw error
        await options.wait(pause)
      }
    }
    return inTurn(request)
  }
}

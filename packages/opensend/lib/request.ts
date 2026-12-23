import {
  OPENSEND_ABORTED_MESSAGE,
  OPENSEND_AGENT,
  OPENSEND_BODY_VERBS,
  OPENSEND_DOT_SEGMENTS,
  OPENSEND_ERROR_CODES,
  OPENSEND_HEADER_TEXT,
  OPENSEND_ID_FIELD,
  OPENSEND_ID_PARAM,
  OPENSEND_IDEMPOTENCY_HEADER,
  OPENSEND_INVALID_IDEMPOTENCY,
  OPENSEND_JSON_TYPE,
  OPENSEND_MS_PER_SECOND,
  OPENSEND_NETWORK_MESSAGE,
  OPENSEND_PATH_PARAM,
  OPENSEND_RATE_LIMITED,
  OPENSEND_REDIRECT,
  OPENSEND_REDIRECT_MESSAGE,
  OPENSEND_REDIRECT_STATUSES,
  OPENSEND_REQUEST_ID_HEADER,
  OPENSEND_REQUEST_OPTIONS,
  OPENSEND_RETRY_AFTER_HEADER,
  OPENSEND_RETRY_BASE_MS,
  OPENSEND_RETRY_STATUSES,
  OPENSEND_RETRY_WAIT_MAX_MS,
  OPENSEND_SAFE_VERBS,
  OPENSEND_SECONDS_ONLY,
  OPENSEND_TIMEOUT_MESSAGE,
  OPENSEND_TIMEOUT_NAME,
  OPENSEND_UNEXPECTED_MESSAGE,
  opensendDotParameter,
  opensendIdNotText,
  opensendMissingParameter,
} from '#opensend/constants/client'
import { OPENSEND_INPUTS } from '#opensend/constants/inputs.generated'
import { OpenSendError } from '#opensend/lib/errors'
import { checkedTimeout } from '#opensend/lib/timeout'
import type {
  OpenSendConfig,
  OpenSendMethod,
  OpenSendRequest,
  OpenSendRequestOptions,
} from '#opensend/types/interfaces/client'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const failed = (message: string, code: string, cause?: unknown): OpenSendError =>
  new OpenSendError(
    message,
    { status: null, code, type: null, requestId: null },
    cause === undefined ? undefined : { cause },
  )

const stopped = (
  cause: unknown,
  own: AbortSignal | undefined,
  timeout: AbortSignal | undefined,
): OpenSendError => {
  if (own?.aborted) return failed(OPENSEND_ABORTED_MESSAGE, OPENSEND_ERROR_CODES.ABORTED, cause)
  const late = timeout?.aborted || (cause instanceof Error && cause.name === OPENSEND_TIMEOUT_NAME)
  return late
    ? failed(OPENSEND_TIMEOUT_MESSAGE, OPENSEND_ERROR_CODES.TIMEOUT, cause)
    : failed(OPENSEND_NETWORK_MESSAGE, OPENSEND_ERROR_CODES.NETWORK, cause)
}

const queryOf = (input: Record<string, unknown>): string => {
  const params = new URLSearchParams()
  for (const [name, value] of Object.entries(input)) {
    if (value === undefined || value === null) continue
    if (Array.isArray(value)) {
      for (const item of value) params.append(name, String(item))
      continue
    }
    params.set(name, isRecord(value) ? JSON.stringify(value) : String(value))
  }
  const text = params.toString()
  return text ? `?${text}` : ''
}

const holdsFields = (method: OpenSendMethod, value: unknown): boolean =>
  isRecord(value) &&
  (OPENSEND_INPUTS[method.name] ?? []).some(
    ({ name }) => Object.hasOwn(value, name) && !OPENSEND_REQUEST_OPTIONS.includes(name),
  )

export const requestOf = (method: OpenSendMethod, args: readonly unknown[]): OpenSendRequest => {
  const [first, second, third] = args
  const named = typeof first === 'string'
  if (!named && method.path.includes(OPENSEND_ID_PARAM) && holdsFields(method, second)) {
    throw failed(
      opensendIdNotText(OPENSEND_ID_FIELD, method.name),
      OPENSEND_ERROR_CODES.MISSING_PARAMETER,
    )
  }
  const bare = named && method.idOnly
  const given = named ? (bare ? undefined : second) : first
  const input: Record<string, unknown> = {
    ...(isRecord(given) ? given : {}),
    ...(named ? { [OPENSEND_ID_FIELD]: first } : {}),
  }
  const last = named && !bare ? third : second
  const options: OpenSendRequestOptions = isRecord(last) ? last : {}
  if (!OPENSEND_HEADER_TEXT.test(String(options.idempotencyKey ?? ''))) {
    throw failed(OPENSEND_INVALID_IDEMPOTENCY, OPENSEND_ERROR_CODES.INVALID_OPTION)
  }
  const path = method.path.replace(OPENSEND_PATH_PARAM, (_whole: string, name: string) => {
    const value = input[name]
    if (value === undefined || value === null || value === '') {
      throw failed(
        opensendMissingParameter(name, method.name),
        OPENSEND_ERROR_CODES.MISSING_PARAMETER,
      )
    }
    if (OPENSEND_DOT_SEGMENTS.includes(String(value))) {
      throw failed(opensendDotParameter(name, method.name), OPENSEND_ERROR_CODES.MISSING_PARAMETER)
    }
    delete input[name]
    return encodeURIComponent(String(value))
  })
  const sends = OPENSEND_BODY_VERBS.includes(method.verb)
  return {
    verb: method.verb,
    path,
    query: sends ? '' : queryOf(input),
    body: sends ? JSON.stringify(input) : null,
    options,
  }
}

const textOf = (value: unknown): string | null =>
  typeof value === 'string' && value !== '' ? value : null

const retryAfterOf = (answer: Response): number | null => {
  const given = answer.headers.get(OPENSEND_RETRY_AFTER_HEADER)?.trim() ?? ''
  if (OPENSEND_SECONDS_ONLY.test(given)) return Number(given)
  const at = Date.parse(given)
  return Number.isNaN(at) ? null : Math.max(0, Math.ceil((at - Date.now()) / OPENSEND_MS_PER_SECOND))
}

const refusalOf = async (answer: Response): Promise<OpenSendError> => {
  const requestId = answer.headers.get(OPENSEND_REQUEST_ID_HEADER)
  let parsed: unknown = null
  try {
    parsed = await answer.json()
  } catch {
    parsed = null
  }
  const error = isRecord(parsed) && isRecord(parsed.error) ? parsed.error : {}
  return new OpenSendError(textOf(error.message) ?? OPENSEND_UNEXPECTED_MESSAGE, {
    status: answer.status,
    code: textOf(error.code) ?? OPENSEND_ERROR_CODES.UNEXPECTED,
    type: textOf(error.type),
    requestId: textOf(error.requestId) ?? requestId,
    retryAfter: retryAfterOf(answer),
  })
}

const redirected = (answer: Response): OpenSendError =>
  new OpenSendError(OPENSEND_REDIRECT_MESSAGE, {
    status: answer.status,
    code: OPENSEND_ERROR_CODES.UNEXPECTED,
    type: null,
    requestId: answer.headers.get(OPENSEND_REQUEST_ID_HEADER),
  })

const joined = (signals: AbortSignal[]): AbortSignal => {
  if (typeof AbortSignal.any === 'function') return AbortSignal.any(signals)
  const controller = new AbortController()
  for (const signal of signals) {
    if (signal.aborted) {
      controller.abort(signal.reason)
      break
    }
    signal.addEventListener('abort', () => controller.abort(signal.reason), { once: true })
  }
  return controller.signal
}

const once = async (
  config: OpenSendConfig,
  request: OpenSendRequest,
  timeoutMs: number,
): Promise<unknown> => {
  const own = request.options.signal
  const timeout = AbortSignal.timeout(timeoutMs)
  const signal = own ? joined([timeout, own]) : timeout
  let answer: Response
  try {
    answer = await config.fetch(`${config.baseUrl}${request.path}${request.query}`, {
      method: request.verb,
      headers: {
        authorization: `Bearer ${config.apiKey}`,
        accept: OPENSEND_JSON_TYPE,
        'user-agent': config.agent ?? OPENSEND_AGENT,
        ...(request.body === null ? {} : { 'content-type': OPENSEND_JSON_TYPE }),
        ...(request.options.idempotencyKey
          ? { [OPENSEND_IDEMPOTENCY_HEADER]: request.options.idempotencyKey }
          : {}),
      },
      body: request.body,
      redirect: OPENSEND_REDIRECT,
      signal,
    })
  } catch (cause) {
    throw stopped(cause, own, timeout)
  }
  if (OPENSEND_REDIRECT_STATUSES.includes(answer.status)) throw redirected(answer)
  if (!answer.ok) throw await refusalOf(answer)
  try {
    return (await answer.json()) as unknown
  } catch (cause) {
    if (own?.aborted || timeout.aborted) throw stopped(cause, own, timeout)
    throw new OpenSendError(
      OPENSEND_UNEXPECTED_MESSAGE,
      {
        status: answer.status,
        code: OPENSEND_ERROR_CODES.UNEXPECTED,
        type: null,
        requestId: answer.headers.get(OPENSEND_REQUEST_ID_HEADER),
      },
      { cause },
    )
  }
}

const retryable = (error: OpenSendError, request: OpenSendRequest): boolean => {
  if (error.code === OPENSEND_ERROR_CODES.ABORTED) return false
  if (error.status === OPENSEND_RATE_LIMITED) return true
  const safe = OPENSEND_SAFE_VERBS.includes(request.verb) || Boolean(request.options.idempotencyKey)
  if (!safe) return false
  if (error.status === null) {
    return error.code === OPENSEND_ERROR_CODES.NETWORK || error.code === OPENSEND_ERROR_CODES.TIMEOUT
  }
  return OPENSEND_RETRY_STATUSES.includes(error.status)
}

const waitOf = (error: OpenSendError, attempt: number): number => {
  if (error.retryAfter !== null) {
    return Math.min(error.retryAfter * OPENSEND_MS_PER_SECOND, OPENSEND_RETRY_WAIT_MAX_MS)
  }
  const grown = Math.min(OPENSEND_RETRY_BASE_MS * 2 ** attempt, OPENSEND_RETRY_WAIT_MAX_MS)
  return grown / 2 + Math.random() * (grown / 2)
}

const paused = (wait: number, signal: AbortSignal | undefined): Promise<void> =>
  new Promise((resolve, reject) => {
    const stopped = (): OpenSendError =>
      failed(OPENSEND_ABORTED_MESSAGE, OPENSEND_ERROR_CODES.ABORTED, signal?.reason)
    if (signal?.aborted) {
      reject(stopped())
      return
    }
    const stop = (): void => {
      clearTimeout(timer)
      reject(stopped())
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', stop)
      resolve()
    }, wait)
    signal?.addEventListener('abort', stop, { once: true })
  })

export const sent = async (
  config: OpenSendConfig,
  method: OpenSendMethod,
  args: readonly unknown[],
): Promise<unknown> => {
  const request = requestOf(method, args)
  const timeoutMs =
    request.options.timeoutMs === undefined
      ? config.timeoutMs
      : checkedTimeout(request.options.timeoutMs)
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await once(config, request, timeoutMs)
    } catch (error) {
      const again =
        error instanceof OpenSendError &&
        attempt < config.maxRetries &&
        retryable(error, request)
      if (!again) throw error
      await paused(waitOf(error, attempt), request.options.signal)
    }
  }
}

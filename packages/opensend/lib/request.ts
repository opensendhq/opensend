import {
  OPENSEND_AGENT,
  OPENSEND_BODY_VERBS,
  OPENSEND_ERROR_CODES,
  OPENSEND_ID_FIELD,
  OPENSEND_IDEMPOTENCY_HEADER,
  OPENSEND_JSON_TYPE,
  OPENSEND_NETWORK_MESSAGE,
  OPENSEND_PATH_PARAM,
  OPENSEND_REQUEST_ID_HEADER,
  OPENSEND_TIMEOUT_MESSAGE,
  OPENSEND_TIMEOUT_NAME,
  OPENSEND_UNEXPECTED_MESSAGE,
  opensendMissingParameter,
} from '#opensend/constants/client'
import { OpenSendError } from '#opensend/lib/errors'
import type {
  OpenSendConfig,
  OpenSendErrorBody,
  OpenSendMethod,
  OpenSendRequest,
  OpenSendRequestOptions,
} from '#opensend/types/interfaces/client'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const failed = (message: string, code: string): OpenSendError =>
  new OpenSendError(message, { status: null, code, type: null, requestId: null })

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

export const requestOf = (method: OpenSendMethod, args: readonly unknown[]): OpenSendRequest => {
  const [first, second, third] = args
  const named = typeof first === 'string'
  const given = named ? second : first
  const input: Record<string, unknown> = {
    ...(isRecord(given) ? given : {}),
    ...(named ? { [OPENSEND_ID_FIELD]: first } : {}),
  }
  const last = named ? third : second
  const options: OpenSendRequestOptions = isRecord(last) ? last : {}
  const path = method.path.replace(OPENSEND_PATH_PARAM, (_whole: string, name: string) => {
    const value = input[name]
    if (value === undefined || value === null || value === '') {
      throw failed(
        opensendMissingParameter(name, method.name),
        OPENSEND_ERROR_CODES.MISSING_PARAMETER,
      )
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

const refusalOf = async (answer: Response): Promise<OpenSendError> => {
  const requestId = answer.headers.get(OPENSEND_REQUEST_ID_HEADER)
  let body: OpenSendErrorBody = {}
  try {
    body = (await answer.json()) as OpenSendErrorBody
  } catch {
    body = {}
  }
  return new OpenSendError(body.error?.message ?? OPENSEND_UNEXPECTED_MESSAGE, {
    status: answer.status,
    code: body.error?.code ?? OPENSEND_ERROR_CODES.UNEXPECTED,
    type: body.error?.type ?? null,
    requestId: body.error?.requestId ?? requestId,
  })
}

export const sent = async (
  config: OpenSendConfig,
  method: OpenSendMethod,
  args: readonly unknown[],
): Promise<unknown> => {
  const request = requestOf(method, args)
  const timeout = AbortSignal.timeout(config.timeoutMs)
  let answer: Response
  try {
    answer = await config.fetch(`${config.baseUrl}${request.path}${request.query}`, {
      method: request.verb,
      headers: {
        authorization: `Bearer ${config.apiKey}`,
        accept: OPENSEND_JSON_TYPE,
        'user-agent': OPENSEND_AGENT,
        ...(request.body === null ? {} : { 'content-type': OPENSEND_JSON_TYPE }),
        ...(request.options.idempotencyKey
          ? { [OPENSEND_IDEMPOTENCY_HEADER]: request.options.idempotencyKey }
          : {}),
      },
      body: request.body,
      signal: request.options.signal
        ? AbortSignal.any([timeout, request.options.signal])
        : timeout,
    })
  } catch (cause) {
    const late = cause instanceof Error && cause.name === OPENSEND_TIMEOUT_NAME
    throw late
      ? failed(OPENSEND_TIMEOUT_MESSAGE, OPENSEND_ERROR_CODES.TIMEOUT)
      : failed(OPENSEND_NETWORK_MESSAGE, OPENSEND_ERROR_CODES.NETWORK)
  }
  if (!answer.ok) throw await refusalOf(answer)
  try {
    return (await answer.json()) as unknown
  } catch {
    throw new OpenSendError(OPENSEND_UNEXPECTED_MESSAGE, {
      status: answer.status,
      code: OPENSEND_ERROR_CODES.UNEXPECTED,
      type: null,
      requestId: answer.headers.get(OPENSEND_REQUEST_ID_HEADER),
    })
  }
}

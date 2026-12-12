import { API_PATHS } from '@repo/api/constants/api-paths'
import {
  DASHBOARD_AUTHORIZATION_HEADER,
  DASHBOARD_CONTENT_TYPE_HEADER,
  DASHBOARD_REQUEST_ID_HEADER,
  DASHBOARD_USER_AGENT_HEADER,
} from '@repo/api/constants/dashboard'
import {
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_REFUSALS,
} from '@repo/api/constants/dashboard-sets'
import {
  SMTP_ACCEPTED,
  SMTP_API_DOWN_TEXT,
  SMTP_API_TIMEOUT_MS,
  SMTP_BEARER,
  SMTP_CHECK_PARAM,
  SMTP_JSON_TYPE,
  SMTP_KEY_CHECKS,
  SMTP_KEY_SHAPE,
  SMTP_REFUSALS,
  SMTP_REFUSED,
  SMTP_REFUSED_TEXT,
  SMTP_REPLY_TEXT_MAX,
  SMTP_REPLY_UNSAFE,
  SMTP_SERVER_ERROR,
  SMTP_SPACE,
  SMTP_TRY_AGAIN,
  SMTP_UNAUTHORIZED,
  SMTP_UNREACHABLE,
  SMTP_UNREACHABLE_TEXT,
  SMTP_USER_AGENT,
  smtpAcceptedLine,
  smtpAcceptedMany,
  smtpAcceptedOne,
  smtpRequestOf,
  smtpSentBefore,
} from '#server/constants/smtp'
import type {
  SmtpAnswer,
  SmtpEmailInput,
  SmtpErrorBody,
  SmtpReply,
  SmtpSent,
  SmtpSentBody,
  SmtpStatus,
} from '#server/types/interfaces/smtp'
import type { SmtpApi, SmtpKeyCheck } from '#server/types/types/smtp'

const headersOf = (key: string): Headers => {
  const headers = new Headers()
  headers.set(DASHBOARD_AUTHORIZATION_HEADER, `${SMTP_BEARER}${key}`)
  headers.set(DASHBOARD_USER_AGENT_HEADER, SMTP_USER_AGENT)
  return headers
}

export const smtpSafeText = (text: string): string =>
  text.replace(SMTP_REPLY_UNSAFE, SMTP_SPACE).trim().slice(0, SMTP_REPLY_TEXT_MAX)

export const remoteApi =
  (base: string): SmtpApi =>
  (path, init) =>
    fetch(new URL(path, base), {
      ...init,
      redirect: 'manual',
      signal: AbortSignal.timeout(SMTP_API_TIMEOUT_MS),
    })

export const checkKey = async (api: SmtpApi, key: string, peer: string): Promise<SmtpKeyCheck> => {
  if (!SMTP_KEY_SHAPE.test(key)) return SMTP_KEY_CHECKS.BAD
  const query = new URLSearchParams()
  query.set(SMTP_CHECK_PARAM, DASHBOARD_NAMESPACES.EMAILS)
  try {
    const response = await api(
      `${API_PATHS.DASHBOARD_METHODS}?${query.toString()}`,
      { method: DASHBOARD_HTTP_METHODS.GET, headers: headersOf(key) },
      peer,
    )
    await response.arrayBuffer().catch(() => undefined)
    if (response.status === SMTP_UNAUTHORIZED) return SMTP_KEY_CHECKS.BAD
    if (response.status >= SMTP_SERVER_ERROR) return SMTP_KEY_CHECKS.UNKNOWN
    return SMTP_KEY_CHECKS.GOOD
  } catch {
    return SMTP_KEY_CHECKS.UNKNOWN
  }
}

export const sendLetter = async (
  api: SmtpApi,
  key: string,
  input: SmtpEmailInput,
  peer: string,
): Promise<SmtpAnswer> => {
  const headers = headersOf(key)
  headers.set(DASHBOARD_CONTENT_TYPE_HEADER, SMTP_JSON_TYPE)
  try {
    const response = await api(
      API_PATHS.DASHBOARD_EMAILS,
      { method: DASHBOARD_HTTP_METHODS.POST, headers, body: JSON.stringify(input) },
      peer,
    )
    const requestId = response.headers.get(DASHBOARD_REQUEST_ID_HEADER) ?? ''
    const body: unknown = await response.json().catch(() => null)
    if (response.ok) {
      const sent = (body ?? {}) as SmtpSentBody
      return {
        ok: true,
        status: response.status,
        sent: { id: sent.id ?? '', status: sent.status ?? '', mode: sent.mode ?? '' },
        code: '',
        message: '',
        requestId,
      }
    }
    const detail = ((body ?? {}) as SmtpErrorBody).error
    return {
      ok: false,
      status: response.status,
      sent: null,
      code: detail?.code ?? '',
      message: detail?.message ?? '',
      requestId: detail?.requestId ?? requestId,
    }
  } catch {
    return { ok: false, status: 0, sent: null, code: '', message: '', requestId: '' }
  }
}

const statusOf = (answer: SmtpAnswer): SmtpStatus => {
  if (answer.status === 0) return SMTP_UNREACHABLE
  if (answer.status >= SMTP_SERVER_ERROR) return SMTP_TRY_AGAIN
  if (answer.code === DASHBOARD_REFUSALS.IDEMPOTENCY_BUSY) return SMTP_TRY_AGAIN
  return SMTP_REFUSALS[answer.status] ?? SMTP_REFUSED
}

const fallbackOf = (answer: SmtpAnswer): string => {
  if (answer.status === 0) return SMTP_UNREACHABLE_TEXT
  if (answer.status >= SMTP_SERVER_ERROR) return SMTP_API_DOWN_TEXT
  return SMTP_REFUSED_TEXT
}

export const acceptedReply = (sent: SmtpSent[]): SmtpReply => {
  const lines = sent.map((entry) => smtpAcceptedLine(entry.id, entry.status, entry.mode))
  const [only] = lines
  if (lines.length === 1 && only) return { ...SMTP_ACCEPTED, lines: [smtpAcceptedOne(only)] }
  return { ...SMTP_ACCEPTED, lines: [smtpAcceptedMany(lines.length), ...lines] }
}

export const refusedReply = (answer: SmtpAnswer, sent: SmtpSent[], total: number): SmtpReply => {
  const said = smtpSafeText(answer.message) || fallbackOf(answer)
  const line = smtpRequestOf(said, smtpSafeText(answer.requestId))
  const before =
    sent.length > 0
      ? [
          smtpSentBefore(sent.length, total),
          ...sent.map((entry) => smtpAcceptedLine(entry.id, entry.status, entry.mode)),
        ]
      : []
  return { ...statusOf(answer), lines: [...before, line] }
}

export const keyRefused = (answer: SmtpAnswer): boolean => answer.status === SMTP_UNAUTHORIZED

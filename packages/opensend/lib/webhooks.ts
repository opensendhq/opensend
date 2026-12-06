import {
  OPENSEND_ERROR_CODES,
  OPENSEND_HEX_PAD,
  OPENSEND_HEX_RADIX,
  OPENSEND_HMAC,
  OPENSEND_HMAC_USES,
  OPENSEND_INVALID_TOLERANCE,
  OPENSEND_MS_PER_SECOND,
  OPENSEND_SIGNATURE_BODY,
  OPENSEND_SIGNATURE_MISSING,
  OPENSEND_SIGNATURE_NO_SECRET,
  OPENSEND_SIGNATURE_OLD,
  OPENSEND_SIGNATURE_PAIR,
  OPENSEND_SIGNATURE_PART,
  OPENSEND_SIGNATURE_TIME,
  OPENSEND_SIGNATURE_TOLERANCE_S,
  OPENSEND_SIGNATURE_VERSION,
  OPENSEND_SIGNATURE_WRONG,
} from '#opensend/constants/client'
import { OpenSendError } from '#opensend/lib/errors'
import type {
  OpenSendWebhookCheck,
  OpenSendWebhookEvent,
} from '#opensend/types/interfaces/client'

const refused = (message: string): OpenSendError =>
  new OpenSendError(message, {
    status: null,
    code: OPENSEND_ERROR_CODES.INVALID_SIGNATURE,
    type: null,
    requestId: null,
  })

const hexOf = (bytes: ArrayBuffer): string =>
  [...new Uint8Array(bytes)]
    .map((byte) => byte.toString(OPENSEND_HEX_RADIX).padStart(OPENSEND_HEX_PAD, '0'))
    .join('')

const sameText = (left: string, right: string): boolean => {
  if (left.length !== right.length) return false
  let difference = 0
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index)
  }
  return difference === 0
}

const isEvent = (value: unknown): value is OpenSendWebhookEvent =>
  typeof value === 'object' &&
  value !== null &&
  'id' in value &&
  'type' in value &&
  typeof value.id === 'string' &&
  typeof value.type === 'string'

export const verifyWebhook = async (check: OpenSendWebhookCheck): Promise<OpenSendWebhookEvent> => {
  const tolerance = check.toleranceSeconds ?? OPENSEND_SIGNATURE_TOLERANCE_S
  const now = check.now ?? Date.now()
  if (!Number.isFinite(tolerance) || tolerance < 0 || !Number.isFinite(now)) {
    throw new OpenSendError(OPENSEND_INVALID_TOLERANCE, {
      status: null,
      code: OPENSEND_ERROR_CODES.INVALID_OPTION,
      type: null,
      requestId: null,
    })
  }
  const parts = (check.signature ?? '')
    .split(OPENSEND_SIGNATURE_PART)
    .map((part) => part.trim().split(OPENSEND_SIGNATURE_PAIR))
  const seconds = parts.find(([name]) => name === OPENSEND_SIGNATURE_TIME)?.[1] ?? ''
  const given = parts.flatMap(([name, value]) =>
    name === OPENSEND_SIGNATURE_VERSION && value ? [value] : [],
  )
  const at = Number(seconds)
  if (!seconds || !Number.isFinite(at) || given.length === 0) {
    throw refused(OPENSEND_SIGNATURE_MISSING)
  }
  const drift = Math.abs(now / OPENSEND_MS_PER_SECOND - at)
  if (drift > tolerance) throw refused(OPENSEND_SIGNATURE_OLD)

  if (!check.secret) throw refused(OPENSEND_SIGNATURE_NO_SECRET)
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(check.secret),
    OPENSEND_HMAC,
    false,
    OPENSEND_HMAC_USES,
  )
  const expected = hexOf(
    await crypto.subtle.sign(
      OPENSEND_HMAC.name,
      key,
      new TextEncoder().encode(`${seconds}.${check.payload}`),
    ),
  )
  if (!given.some((signature) => sameText(signature, expected))) {
    throw refused(OPENSEND_SIGNATURE_WRONG)
  }
  let event: unknown
  try {
    event = JSON.parse(check.payload)
  } catch {
    throw refused(OPENSEND_SIGNATURE_BODY)
  }
  if (!isEvent(event)) throw refused(OPENSEND_SIGNATURE_BODY)
  return event
}

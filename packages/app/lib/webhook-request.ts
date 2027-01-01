import {
  WEBHOOK_API_KEYS,
  WEBHOOK_BASE64_SHAPE,
  WEBHOOK_BASE64_TOKEN,
  WEBHOOK_BODY_END,
  WEBHOOK_DIGEST_BYTES,
  WEBHOOK_DIGITS,
  WEBHOOK_ENDPOINT_IDS,
  WEBHOOK_FORMAT_IDS,
  WEBHOOK_FORMATS,
  WEBHOOK_GITHUB,
  WEBHOOK_HEX_DIGEST,
  WEBHOOK_HEX_TOKEN,
  WEBHOOK_ID_NAME,
  WEBHOOK_KEY_USES,
  WEBHOOK_LONG_BYTES,
  WEBHOOK_LOWER_HEX,
  WEBHOOK_MAILGUN,
  WEBHOOK_MAILGUN_PARTS,
  WEBHOOK_MASKED,
  WEBHOOK_MASKED_END,
  WEBHOOK_OLD_GITHUB_HEADER,
  WEBHOOK_OTHER,
  WEBHOOK_PUBLIC_KEY,
  WEBHOOK_QUOTES,
  WEBHOOK_SECRET_NOTES,
  WEBHOOK_SECRET_PREFIX,
  WEBHOOK_SECRET_VERSION,
  WEBHOOK_SHAPES,
  WEBHOOK_SHORT_BYTES,
  WEBHOOK_SIGNED_NAME,
  WEBHOOK_SIGNED_TEXTS,
  WEBHOOK_SPACES,
  WEBHOOK_TIME_NAME,
  WEBHOOK_TIME_PAIR,
  WEBHOOK_TIMED_TEXTS,
  WEBHOOK_TOKEN_GAPS,
  WEBHOOK_UNNAMED,
  WEBHOOK_UPPER_HEX,
  WEBHOOK_WRITINGS,
} from '@/constants/webhook-signature'
import { bytesOfBase64, hexOf } from '@/lib/site-tool-bytes'
import { webhookFieldOf } from '@/lib/webhook-body'
import type {
  WebhookDigest,
  WebhookFormat,
  WebhookRequest,
  WebhookSecret,
  WebhookSignature,
} from '@/types/interfaces/webhook-signature'
import type {
  WebhookFormatId,
  WebhookHeaders,
  WebhookSecretNote,
} from '@/types/types/webhook-signature'

const fromHex = (text: string): WebhookDigest | null => {
  const size = text.length / 2
  if (size === WEBHOOK_SHORT_BYTES) return { digest: '', writing: WEBHOOK_WRITINGS.SHORT }
  if (size === WEBHOOK_LONG_BYTES) return { digest: '', writing: WEBHOOK_WRITINGS.LONG }
  if (size !== WEBHOOK_DIGEST_BYTES) return null
  const capitals = WEBHOOK_UPPER_HEX.test(text) && !WEBHOOK_LOWER_HEX.test(text)
  return {
    digest: text.toLowerCase(),
    writing: capitals ? WEBHOOK_WRITINGS.CAPITALS : WEBHOOK_WRITINGS.HEX,
  }
}

const fromBase64 = (text: string): WebhookDigest | null => {
  const bytes = bytesOfBase64(text)
  if (!bytes) return null
  if (bytes.length === WEBHOOK_DIGEST_BYTES) {
    return { digest: hexOf(bytes), writing: WEBHOOK_WRITINGS.BASE64 }
  }
  if (bytes.length === WEBHOOK_SHORT_BYTES) return { digest: '', writing: WEBHOOK_WRITINGS.SHORT }
  if (bytes.length !== WEBHOOK_LONG_BYTES) return null
  const inner = new TextDecoder().decode(bytes)
  return WEBHOOK_HEX_DIGEST.test(inner)
    ? { digest: inner.toLowerCase(), writing: WEBHOOK_WRITINGS.TWICE }
    : { digest: '', writing: WEBHOOK_WRITINGS.LONG }
}

const ofToken = (token: string): WebhookDigest | null => {
  const hex = WEBHOOK_HEX_TOKEN.exec(token)?.[1]
  const read = hex ? fromHex(hex) : null
  if (read) return read
  const base64 = WEBHOOK_BASE64_TOKEN.exec(token)?.[1]
  return base64 ? fromBase64(base64) : null
}

export const webhookDigestOf = (text: string): WebhookDigest | null => {
  const read = text
    .split(WEBHOOK_TOKEN_GAPS)
    .map(ofToken)
    .filter((digest): digest is WebhookDigest => digest !== null)
  return read.find(({ digest }) => digest) ?? read[0] ?? null
}

const unnamedOf = (headers: WebhookHeaders, anyName: boolean): [string, string][] =>
  [...headers].filter(
    ([name, value]) =>
      (anyName || WEBHOOK_SIGNED_NAME.test(name)) && Boolean(webhookDigestOf(value)?.digest),
  )

const valueOf = (headers: WebhookHeaders, name: string): string =>
  name ? (headers.get(name.toLowerCase()) ?? '') : ''

export const webhookFormatOf = (
  headers: WebhookHeaders,
  body: string,
  asked: WebhookFormatId | null,
): WebhookFormat | null => {
  if (asked) return WEBHOOK_FORMATS.find(({ id }) => id === asked) ?? null
  const named = WEBHOOK_FORMATS.find(({ signature }) =>
    signature.some((name) => valueOf(headers, name)),
  )
  if (named) return named
  if (valueOf(headers, WEBHOOK_OLD_GITHUB_HEADER)) return WEBHOOK_GITHUB
  if (unnamedOf(headers, false).length > 0) return WEBHOOK_OTHER
  return webhookFieldOf(body, 'signature', 'signature') ? WEBHOOK_MAILGUN : null
}

const entriesOf = ({ shape }: WebhookFormat, value: string): WebhookSignature[] => {
  if (!value) return []
  if (shape === WEBHOOK_SHAPES.BARE) {
    return [{ scheme: '', text: value, digest: webhookDigestOf(value)?.digest ?? '' }]
  }
  const listed = shape === WEBHOOK_SHAPES.LIST
  const pieces = shape === WEBHOOK_SHAPES.LEAD ? [value] : value.split(listed ? WEBHOOK_SPACES : ',')
  return pieces.flatMap((piece) => {
    const text = piece.trim()
    const cut = text.indexOf(listed ? ',' : '=')
    if (cut < 1) return []
    const rest = text.slice(cut + 1)
    return [{ scheme: text.slice(0, cut), text: rest, digest: webhookDigestOf(rest)?.digest ?? '' }]
  })
}

const digits = (text: string): string => (WEBHOOK_DIGITS.test(text) ? text : '')

const blank = (format: WebhookFormat): WebhookRequest => ({
  format,
  signatures: [],
  aside: [],
  id: '',
  time: '',
  token: '',
  secretEnd: '',
  bodyEnd: '',
  old: false,
  missing: [],
})

const mailgunRequest = (format: WebhookFormat, body: string): WebhookRequest => {
  const text = webhookFieldOf(body, 'signature', 'signature')
  const time = digits(webhookFieldOf(body, 'signature', 'timestamp'))
  const token = webhookFieldOf(body, 'signature', 'token')
  return {
    ...blank(format),
    signatures: entriesOf(format, text),
    time,
    token,
    missing: [
      ...(time ? [] : [WEBHOOK_MAILGUN_PARTS.TIMESTAMP]),
      ...(token ? [] : [WEBHOOK_MAILGUN_PARTS.TOKEN]),
      ...(text ? [] : [WEBHOOK_MAILGUN_PARTS.SIGNATURE]),
    ],
  }
}

const otherRequest = (format: WebhookFormat, headers: WebhookHeaders): WebhookRequest => {
  const named = unnamedOf(headers, false)
  const found = named.length > 0 ? named : unnamedOf(headers, true)
  const paired = found.map(([, value]) => WEBHOOK_TIME_PAIR.exec(value)?.[1]).find(Boolean)
  const timed = [...headers].find(([name, value]) => WEBHOOK_TIME_NAME.test(name) && digits(value))
  return {
    ...blank(format),
    signatures: found.flatMap(([, value]) => entriesOf(format, value)),
    time: paired ?? timed?.[1] ?? '',
    id: [...headers].find(([name]) => WEBHOOK_ID_NAME.test(name))?.[1] ?? '',
  }
}

export const webhookRequestOf = (
  format: WebhookFormat,
  headers: WebhookHeaders,
  body: string,
): WebhookRequest => {
  if (format.id === WEBHOOK_FORMAT_IDS.MAILGUN) return mailgunRequest(format, body)
  if (format.id === WEBHOOK_FORMAT_IDS.OTHER) return otherRequest(format, headers)

  const value =
    format.signature.map((name) => valueOf(headers, name)).find(Boolean) ??
    valueOf(headers, WEBHOOK_UNNAMED)
  const entries = entriesOf(format, value)
  const textOf = (scheme: string): string =>
    entries.find((entry) => entry.scheme === scheme)?.text ?? ''
  const paired = format.shape === WEBHOOK_SHAPES.PAIRS
  const time = digits(paired ? textOf('t') : valueOf(headers, format.time))
  const id = valueOf(headers, format.message)
  const timeName = format.time || (format.signature[0] ?? '')
  const timed = WEBHOOK_TIMED_TEXTS.includes(format.text)
  const bodyEnd = textOf('payload').toLowerCase()

  return {
    ...blank(format),
    signatures: entries.filter(({ scheme }) => scheme === format.scheme),
    aside: entries
      .map(({ scheme }) => scheme)
      .filter((scheme) => scheme !== format.scheme && scheme.startsWith('v')),
    id,
    time,
    secretEnd: WEBHOOK_MASKED_END.exec(textOf('secret'))?.[1] ?? '',
    bodyEnd: WEBHOOK_BODY_END.test(bodyEnd) ? bodyEnd : '',
    old: !value && Boolean(valueOf(headers, WEBHOOK_OLD_GITHUB_HEADER)),
    missing: [
      ...(timed && !time ? [timeName] : []),
      ...(format.text === WEBHOOK_SIGNED_TEXTS.ID_TIME_BODY && !id ? [format.message] : []),
    ],
  }
}

const wrongKind = ({ id, key }: WebhookFormat, text: string, rest: string): WebhookSecretNote[] => {
  const startsWith = (starts: string[] | undefined) =>
    Boolean(starts?.some((start) => text.startsWith(start)))
  if (WEBHOOK_MASKED.test(text)) return [WEBHOOK_SECRET_NOTES.MASKED]
  if (WEBHOOK_PUBLIC_KEY.test(text)) return [WEBHOOK_SECRET_NOTES.PUBLIC_KEY]
  if (startsWith(WEBHOOK_API_KEYS[id])) return [WEBHOOK_SECRET_NOTES.API_KEY]
  if (startsWith(WEBHOOK_ENDPOINT_IDS[id])) return [WEBHOOK_SECRET_NOTES.ENDPOINT]
  const decodes = WEBHOOK_BASE64_SHAPE.test(rest) && bytesOfBase64(rest)
  return key === WEBHOOK_KEY_USES.DECODED && !decodes ? [WEBHOOK_SECRET_NOTES.NOT_BASE64] : []
}

export const webhookSecretOf = (format: WebhookFormat, given: string): WebhookSecret => {
  const trimmed = given.trim()
  const quoted =
    trimmed.length > 2 &&
    trimmed.startsWith(trimmed.slice(-1)) &&
    WEBHOOK_QUOTES.includes(trimmed.slice(-1))
  const bare = quoted ? trimmed.slice(1, -1).trim() : trimmed
  const versioned = bare.startsWith(`${WEBHOOK_SECRET_VERSION}${WEBHOOK_SECRET_PREFIX}`)
  const text = versioned ? bare.slice(WEBHOOK_SECRET_VERSION.length) : bare
  const rest = text.startsWith(WEBHOOK_SECRET_PREFIX)
    ? text.slice(WEBHOOK_SECRET_PREFIX.length)
    : text
  return {
    text,
    rest,
    notes: [
      ...wrongKind(format, text, rest),
      ...(trimmed === given ? [] : [WEBHOOK_SECRET_NOTES.SPACES]),
      ...(quoted ? [WEBHOOK_SECRET_NOTES.QUOTES] : []),
      ...(versioned ? [WEBHOOK_SECRET_NOTES.VERSION] : []),
    ],
  }
}

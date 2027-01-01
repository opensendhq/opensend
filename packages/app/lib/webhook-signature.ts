import {
  WEBHOOK_BODY_LIMIT,
  WEBHOOK_FORMAT_IDS,
  WEBHOOK_GAPS,
  WEBHOOK_HASH,
  WEBHOOK_HASH_USES,
  WEBHOOK_HEADERS_LIMIT,
  WEBHOOK_HMAC,
  WEBHOOK_KEY_ACTIONS,
  WEBHOOK_KEY_USES,
  WEBHOOK_LOST_BODIES,
  WEBHOOK_MILLISECOND_DIGITS,
  WEBHOOK_MS_PER_SECOND,
  WEBHOOK_SECRET_LIMIT,
  WEBHOOK_SHAPES,
  WEBHOOK_SIGNED_TEXTS,
  WEBHOOK_SPELLINGS,
  WEBHOOK_TRIAL_TEXT,
  WEBHOOK_TRIALS_AT_ONCE,
  WEBHOOK_TRIED_TEXTS,
  WEBHOOK_WRITINGS,
} from '@/constants/webhook-signature'
import { base64Of, bytesOfBase64, bytesOfHex, bytesOfText, hexOf } from '@/lib/site-tool-bytes'
import { webhookBodiesOf } from '@/lib/webhook-body'
import { webhookHeadersOf } from '@/lib/webhook-headers'
import {
  webhookDigestOf,
  webhookFormatOf,
  webhookRequestOf,
  webhookSecretOf,
} from '@/lib/webhook-request'
import type {
  WebhookAnswer,
  WebhookBody,
  WebhookFormat,
  WebhookInput,
  WebhookKey,
  WebhookMatch,
  WebhookOwn,
  WebhookRequest,
  WebhookSecret,
  WebhookSignedParts,
  WebhookTrial,
  WebhookVerdict,
} from '@/types/interfaces/webhook-signature'
import type { SiteToolBytes } from '@/types/types/site-tool-bytes'
import type { WebhookGap, WebhookKeyUse, WebhookSignedText } from '@/types/types/webhook-signature'

const signedTexts: Record<WebhookSignedText, (parts: WebhookSignedParts) => string> = {
  [WEBHOOK_SIGNED_TEXTS.BODY]: ({ body }) => body,
  [WEBHOOK_SIGNED_TEXTS.TIME_BODY]: ({ time, body }) => `${time}.${body}`,
  [WEBHOOK_SIGNED_TEXTS.ID_TIME_BODY]: ({ id, time, body }) => `${id}.${time}.${body}`,
  [WEBHOOK_SIGNED_TEXTS.VERSION_TIME_BODY]: ({ time, body }) => `v0:${time}:${body}`,
  [WEBHOOK_SIGNED_TEXTS.TIME_COLON_BODY]: ({ time, body }) => `${time}:${body}`,
  [WEBHOOK_SIGNED_TEXTS.TIME_JOINED_BODY]: ({ time, body }) => `${time}${body}`,
  [WEBHOOK_SIGNED_TEXTS.TIME_TOKEN]: ({ time, token }) => `${time}${token}`,
}

export const webhookSignedText = (kind: WebhookSignedText, parts: WebhookSignedParts): string =>
  signedTexts[kind](parts)

const keyOf = (bytes: SiteToolBytes): Promise<CryptoKey> =>
  crypto.subtle.importKey('raw', bytes, WEBHOOK_HMAC, false, WEBHOOK_KEY_ACTIONS)

const macOf = async (key: CryptoKey, text: string): Promise<string> =>
  hexOf(new Uint8Array(await crypto.subtle.sign(WEBHOOK_HMAC, key, bytesOfText(text))))

const hashOf = async (text: string): Promise<string> =>
  hexOf(new Uint8Array(await crypto.subtle.digest(WEBHOOK_HASH, bytesOfText(text))))

const keyOfUse = (use: WebhookKeyUse, bytes: SiteToolBytes | null): WebhookKey[] =>
  bytes && bytes.length > 0 ? [{ use, bytes }] : []

const keysOf = ({ key }: WebhookFormat, { text, rest }: WebhookSecret, given: string) => {
  const all = [
    ...keyOfUse(WEBHOOK_KEY_USES.TEXT, bytesOfText(text)),
    ...keyOfUse(WEBHOOK_KEY_USES.DECODED, bytesOfBase64(rest)),
    ...keyOfUse(WEBHOOK_KEY_USES.REST, bytesOfText(rest)),
    ...keyOfUse(WEBHOOK_KEY_USES.HEX, bytesOfHex(rest)),
    ...keyOfUse(WEBHOOK_KEY_USES.LINE, bytesOfText(`${text}\n`)),
    ...keyOfUse(WEBHOOK_KEY_USES.LINE, bytesOfText(given)),
    ...keyOfUse(WEBHOOK_KEY_USES.QUOTED, bytesOfText(`"${text}"`)),
  ].toSorted((one, other) => Number(other.use === key) - Number(one.use === key))
  const seen = new Set<string>()
  return all.filter(({ bytes }) => {
    const spelled = hexOf(bytes)
    if (seen.has(spelled)) return false
    seen.add(spelled)
    return true
  })
}

const isOther = ({ id }: WebhookFormat): boolean => id === WEBHOOK_FORMAT_IDS.OTHER

const textsOf = ({ format, id, time }: WebhookRequest): WebhookSignedText[] => {
  const tried = WEBHOOK_TRIED_TEXTS.filter((kind) => {
    if (kind === WEBHOOK_SIGNED_TEXTS.BODY) return true
    return Boolean(time) && (kind !== WEBHOOK_SIGNED_TEXTS.ID_TIME_BODY || Boolean(id))
  })
  return isOther(format) ? tried : [...new Set([format.text, ...tried])]
}

const trialsOf = (
  request: WebhookRequest,
  keys: WebhookKey[],
  bodies: WebhookBody[],
): WebhookTrial[] => {
  const { format } = request
  const other = isOther(format)
  const faultsOf = (key: WebhookKey, body: WebhookBody, text: WebhookSignedText): number =>
    body.changes.length +
    (other ? 0 : Number(key.use !== format.key) + Number(text !== format.text))
  const all = textsOf(request)
    .flatMap((text) =>
      keys.flatMap((key) =>
        bodies.map((body) => ({ key, body, text, faults: faultsOf(key, body, text) })),
      ),
    )
    .toSorted((one, next) => one.faults - next.faults)

  const trials: WebhookTrial[] = []
  let size = 0
  for (const trial of all) {
    size += trial.body.text.length
    if (size > WEBHOOK_TRIAL_TEXT) break
    trials.push(trial)
  }
  return trials
}

const searched = async (
  request: WebhookRequest,
  trials: WebhookTrial[],
  wanted: string[],
): Promise<WebhookMatch | null> => {
  const ready = new Map<WebhookKey, Promise<CryptoKey>>()
  const keyFor = (key: WebhookKey): Promise<CryptoKey> => {
    const held = ready.get(key) ?? keyOf(key.bytes)
    ready.set(key, held)
    return held
  }

  for (let start = 0; start < trials.length; start += WEBHOOK_TRIALS_AT_ONCE) {
    const round = trials.slice(start, start + WEBHOOK_TRIALS_AT_ONCE)
    const digests = await Promise.all(
      round.map(async ({ key, body, text }) =>
        macOf(await keyFor(key), webhookSignedText(text, { ...request, body: body.text })),
      ),
    )
    const hit = digests.findIndex((digest) => wanted.includes(digest))
    const trial = round[hit]
    if (trial) {
      return {
        at: wanted.indexOf(digests[hit] ?? ''),
        hash: WEBHOOK_HASH_USES.HMAC,
        key: trial.key.use,
        text: trial.text,
        changes: trial.body.changes,
      }
    }
  }
  return null
}

const hashedOtherwise = async (
  request: WebhookRequest,
  secret: WebhookSecret,
  body: string,
  wanted: string,
): Promise<WebhookMatch | null> => {
  const { text: kind, key } = request.format
  const text = webhookSignedText(kind, { ...request, body })
  const plain = await Promise.all([text, body].map(hashOf))
  const joined = await Promise.all(
    [text, body].flatMap((part) => [`${secret.text}${part}`, `${part}${secret.text}`]).map(hashOf),
  )
  const swapped = await Promise.all(
    [text, body].map(async (part) => macOf(await keyOf(bytesOfText(part)), secret.text)),
  )
  const hash = plain.includes(wanted)
    ? WEBHOOK_HASH_USES.PLAIN
    : joined.includes(wanted)
      ? WEBHOOK_HASH_USES.JOINED
      : swapped.includes(wanted)
        ? WEBHOOK_HASH_USES.SWAPPED
        : null
  return hash && { at: 0, hash, key, text: kind, changes: [] }
}

const ownOf = async (
  request: WebhookRequest,
  secret: WebhookSecret,
  keys: WebhookKey[],
  bodies: WebhookBody[],
  given: string,
): Promise<WebhookOwn | null> => {
  if (!given.trim()) return null
  const read = webhookDigestOf(given)
  if (!read?.digest) {
    return { digest: '', writing: read?.writing ?? WEBHOOK_WRITINGS.UNREADABLE, match: null }
  }
  const trials = trialsOf(request, keys, [...bodies, ...WEBHOOK_LOST_BODIES])
  const match =
    (await searched(request, trials, [read.digest])) ??
    (await hashedOtherwise(request, secret, bodies[0]?.text ?? '', read.digest))
  return { ...read, match }
}

export const webhookSpelled = ({ spelling }: WebhookFormat, digest: string): string =>
  spelling === WEBHOOK_SPELLINGS.HEX ? digest : base64Of(bytesOfHex(digest) ?? new Uint8Array())

export const webhookHeaderValue = (
  { shape, scheme }: WebhookFormat,
  signature: string,
  time: string,
): string => {
  if (!signature || shape === WEBHOOK_SHAPES.BARE) return signature
  if (shape === WEBHOOK_SHAPES.PAIRS) return `t=${time},${scheme}=${signature}`
  return shape === WEBHOOK_SHAPES.LIST ? `${scheme},${signature}` : `${scheme}=${signature}`
}

export const webhookMac = async (
  format: WebhookFormat,
  given: string,
  text: string,
): Promise<string> => {
  const [key] = keysOf(format, webhookSecretOf(format, given), given)
  return key?.use === format.key ? macOf(await keyOf(key.bytes), text) : ''
}

const verdictOf = async (
  request: WebhookRequest,
  { body, secret: given, own, now }: WebhookInput,
): Promise<WebhookVerdict> => {
  const { format, signatures, time } = request
  const secret = webhookSecretOf(format, given)
  const keys = keysOf(format, secret, given)
  const bodies = webhookBodiesOf(body)
  const wanted = signatures.map(({ digest }) => digest)
  const signed = webhookSignedText(format.text, { ...request, body })
  const trials = wanted.some(Boolean) ? trialsOf(request, keys, bodies) : []
  const [mac, received, ours, bodyDigest] = await Promise.all([
    isOther(format) ? '' : webhookMac(format, given, signed),
    searched(request, trials, wanted),
    ownOf(request, secret, keys, bodies, own),
    hashOf(body),
  ])
  const expected = mac ? webhookSpelled(format, mac) : ''
  const inMilliseconds = time.length >= WEBHOOK_MILLISECOND_DIGITS
  const seconds = Number(time) / (inMilliseconds ? WEBHOOK_MS_PER_SECOND : 1)

  return {
    request,
    secret,
    expected,
    header: webhookHeaderValue(format, expected, time),
    signed,
    received,
    own: ours,
    bodyDigest,
    age: time ? Math.round(now / WEBHOOK_MS_PER_SECOND - seconds) : null,
    inMilliseconds,
  }
}

const tooLong = ({ headers, body, secret, own }: WebhookInput): boolean =>
  headers.length > WEBHOOK_HEADERS_LIMIT ||
  body.length > WEBHOOK_BODY_LIMIT ||
  secret.length > WEBHOOK_SECRET_LIMIT ||
  own.length > WEBHOOK_SECRET_LIMIT

const unanswered = (
  gap: WebhookGap,
  format: WebhookFormat | null,
  missing: string[] = [],
): WebhookAnswer => ({ gap, format, missing, verdict: null })

export const webhookAnswerOf = async (input: WebhookInput): Promise<WebhookAnswer> => {
  const { headers, body, secret, own, asked } = input
  if (![headers, body, secret, own].some((text) => text.trim())) {
    return unanswered(WEBHOOK_GAPS.EVERYTHING, null)
  }
  if (tooLong(input)) return unanswered(WEBHOOK_GAPS.LONG, null)
  const held = webhookHeadersOf(headers)
  const format = webhookFormatOf(held, body, asked)
  if (!format) return unanswered(WEBHOOK_GAPS.SIGNATURE, null)
  if (!body) return unanswered(WEBHOOK_GAPS.BODY, format)
  const request = webhookRequestOf(format, held, body)
  if (request.missing.length > 0) {
    return unanswered(WEBHOOK_GAPS.PARTS, format, request.missing)
  }
  if (isOther(format) && request.signatures.length === 0) {
    return unanswered(WEBHOOK_GAPS.SIGNATURE, format)
  }
  if (!secret.trim()) return unanswered(WEBHOOK_GAPS.SECRET, format)
  return { gap: null, missing: [], format, verdict: await verdictOf(request, input) }
}

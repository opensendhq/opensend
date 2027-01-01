import { SITE_TOOL_FINDING_KINDS } from '@/constants/site-tools'
import {
  WEBHOOK_CHANGE_CODES,
  WEBHOOK_CHANGE_FACES,
  WEBHOOK_DECODED_KEY_FACES,
  WEBHOOK_HASH_FACES,
  WEBHOOK_KEY_FACES,
  WEBHOOK_KEY_LINES,
  WEBHOOK_SECRET_FACES,
  WEBHOOK_SECRET_KINDS,
  WEBHOOK_WRITING_FACES,
} from '@/constants/webhook-findings'
import {
  WEBHOOK_FORMAT_IDS,
  WEBHOOK_FORMAT_NAMES,
  WEBHOOK_HASH_USES,
  WEBHOOK_KEY_USES,
  WEBHOOK_MINUTE_S,
  WEBHOOK_MS_PER_SECOND,
  WEBHOOK_SHAPES,
  WEBHOOK_SHORT_TEXT,
  WEBHOOK_SPACES_ANY,
  WEBHOOK_SPELLINGS,
  WEBHOOK_TIME_TEXT,
  WEBHOOK_WRITINGS,
} from '@/constants/webhook-signature'
import { webhookDigestOf } from '@/lib/webhook-request'
import type {
  WebhookFace,
  WebhookFacts,
  WebhookFinding,
  WebhookFormat,
  WebhookMatch,
  WebhookVerdict,
} from '@/types/interfaces/webhook-signature'
import type { SiteToolFindingKind } from '@/types/types/site-tools'
import type { WebhookWriting } from '@/types/types/webhook-signature'
import { m } from '@repo/messages/paraglide/messages'
import { RELATIVE_TIME_STEPS } from '@repo/ui/constants/lib'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'

export const webhookNameOf = ({ id }: WebhookFormat): string =>
  id === WEBHOOK_FORMAT_IDS.OTHER
    ? m['site.tools.webhookSignatureChecker.find.service']()
    : WEBHOOK_FORMAT_NAMES[id]

export const webhookAgeText = (seconds: number): string => {
  const step =
    RELATIVE_TIME_STEPS.find((candidate) => Math.abs(seconds) >= candidate.seconds) ??
    RELATIVE_TIME_STEPS.at(-1)
  return step
    ? new Intl.RelativeTimeFormat('en', { numeric: 'auto' }).format(
        -Math.round(seconds / step.seconds),
        step.unit,
      )
    : ''
}

const found = (
  id: string,
  kind: SiteToolFindingKind,
  title: string,
  line: string,
): WebhookFinding => ({ id, kind, title, line })

const faced = (
  id: string,
  kind: SiteToolFindingKind,
  face: WebhookFace | undefined,
  facts: WebhookFacts,
): WebhookFinding[] => (face ? [found(id, kind, face.title(), face.line(facts))] : [])

const keyFace = (format: WebhookFormat, { key }: WebhookMatch): WebhookFace | undefined =>
  (format.key === WEBHOOK_KEY_USES.DECODED ? WEBHOOK_DECODED_KEY_FACES[key] : undefined) ??
  WEBHOOK_KEY_FACES[key]

const slipsOf = (
  format: WebhookFormat,
  match: WebhookMatch,
  kind: SiteToolFindingKind,
): WebhookFinding[] => {
  const name = webhookNameOf(format)
  if (match.hash !== WEBHOOK_HASH_USES.HMAC) {
    return faced(`hash-${match.hash}`, kind, WEBHOOK_HASH_FACES[match.hash], { name, code: '' })
  }
  return [
    ...(match.key === format.key
      ? []
      : faced(`key-${match.key}`, kind, keyFace(format, match), { name, code: '' })),
    ...(match.text === format.text
      ? []
      : [
          found(
            'text',
            kind,
            m['site.tools.webhookSignatureChecker.text.title'](),
            m['site.tools.webhookSignatureChecker.text.line']({
              name,
              found: match.text,
              wanted: format.text,
            }),
          ),
        ]),
    ...match.changes.flatMap((change) =>
      faced(`change-${change}`, kind, WEBHOOK_CHANGE_FACES[change], {
        name,
        code: WEBHOOK_CHANGE_CODES[change] ?? '',
      }),
    ),
  ]
}

const recipeLine = ({ text, key }: WebhookMatch, writing: WebhookWriting | undefined): string =>
  m['site.tools.webhookSignatureChecker.find.foundLine']({
    text,
    key: WEBHOOK_KEY_LINES[key](),
    spelling:
      writing === WEBHOOK_WRITINGS.BASE64
        ? m['site.tools.webhookSignatureChecker.find.base64']()
        : m['site.tools.webhookSignatureChecker.find.hex'](),
  })

const likeReceived = (format: WebhookFormat, received: WebhookMatch | null): WebhookFormat =>
  format.id === WEBHOOK_FORMAT_IDS.OTHER && received
    ? { ...format, key: received.key, text: received.text }
    : format

const unmatched = (verdict: WebhookVerdict): WebhookFinding[] => {
  const { request, secret, bodyDigest } = verdict
  const { format, signatures, secretEnd, bodyEnd } = request
  const name = webhookNameOf(format)
  const { BAD } = SITE_TOOL_FINDING_KINDS
  if (!signatures.some(({ digest }) => digest)) {
    return [
      found(
        'cut',
        BAD,
        m['site.tools.webhookSignatureChecker.find.cutTitle'](),
        format.spelling === WEBHOOK_SPELLINGS.HEX
          ? m['site.tools.webhookSignatureChecker.find.cutHexLine']()
          : m['site.tools.webhookSignatureChecker.find.cutBase64Line'](),
      ),
    ]
  }
  const otherBody = Boolean(bodyEnd) && !bodyDigest.endsWith(bodyEnd)
  const named = [
    ...(secretEnd && !secret.text.endsWith(secretEnd)
      ? [
          found(
            'other-secret',
            BAD,
            m['site.tools.webhookSignatureChecker.find.otherSecretTitle'](),
            m['site.tools.webhookSignatureChecker.find.otherSecretLine']({ name, end: secretEnd }),
          ),
        ]
      : []),
    ...(otherBody
      ? [
          found(
            'other-body',
            BAD,
            m['site.tools.webhookSignatureChecker.find.otherBodyTitle'](),
            m['site.tools.webhookSignatureChecker.find.otherBodyLine']({
              name,
              sent: bodyEnd,
              given: bodyDigest.slice(-bodyEnd.length),
            }),
          ),
        ]
      : []),
  ]
  if (named.length > 0) return named
  return [
    found(
      'none',
      BAD,
      m['site.tools.webhookSignatureChecker.find.noneTitle'](),
      bodyEnd
        ? m['site.tools.webhookSignatureChecker.find.noneBodyLine']()
        : m['site.tools.webhookSignatureChecker.find.noneLine'](),
    ),
  ]
}

const matched = (verdict: WebhookVerdict, received: WebhookMatch): WebhookFinding[] => {
  const { format, signatures } = verdict.request
  const { GOOD, BAD, WARN } = SITE_TOOL_FINDING_KINDS
  const like = likeReceived(format, received)
  const slips = slipsOf(like, received, WARN)
  if (slips.length > 0) {
    const onlyBody = received.key === like.key && received.text === like.text
    return [
      found(
        'mismatch',
        BAD,
        m['site.tools.webhookSignatureChecker.find.mismatchTitle'](),
        onlyBody
          ? m['site.tools.webhookSignatureChecker.find.mismatchBodyLine']()
          : m['site.tools.webhookSignatureChecker.find.mismatchOtherLine']({
              name: webhookNameOf(format),
            }),
      ),
      ...slips,
    ]
  }
  if (format.id === WEBHOOK_FORMAT_IDS.OTHER) {
    return [
      found(
        'found',
        GOOD,
        m['site.tools.webhookSignatureChecker.find.foundTitle'](),
        recipeLine(received, webhookDigestOf(signatures[received.at]?.text ?? '')?.writing),
      ),
    ]
  }
  return [
    found(
      'right',
      GOOD,
      m['site.tools.webhookSignatureChecker.find.rightTitle'](),
      signatures.length > 1
        ? m['site.tools.webhookSignatureChecker.find.rightOneLine']({
            at: received.at + 1,
            count: signatures.length,
          })
        : m['site.tools.webhookSignatureChecker.find.rightLine']({ name: webhookNameOf(format) }),
    ),
  ]
}

const signatureFindings = (verdict: WebhookVerdict): WebhookFinding[] => {
  const { request, received } = verdict
  const { INFO, BAD } = SITE_TOOL_FINDING_KINDS
  if (received) return matched(verdict, received)
  if (request.signatures.length > 0) return unmatched(verdict)
  return [
    request.old
      ? found(
          'old-header',
          BAD,
          m['site.tools.webhookSignatureChecker.find.oldHeaderTitle'](),
          m['site.tools.webhookSignatureChecker.find.oldHeaderLine'](),
        )
      : found(
          'no-signature',
          INFO,
          m['site.tools.webhookSignatureChecker.find.noSignatureTitle'](),
          m['site.tools.webhookSignatureChecker.find.noSignatureLine'](),
        ),
  ]
}

const timeFindings = ({ request, age, inMilliseconds }: WebhookVerdict): WebhookFinding[] => {
  const { tolerance } = request.format
  const { BAD, WARN } = SITE_TOOL_FINDING_KINDS
  if (age === null || tolerance === 0) return []
  const minutes = tolerance / WEBHOOK_MINUTE_S
  if (inMilliseconds) {
    return [
      found(
        'milliseconds',
        BAD,
        m['site.tools.webhookSignatureChecker.find.millisecondsTitle'](),
        m['site.tools.webhookSignatureChecker.find.millisecondsLine'](),
      ),
    ]
  }
  if (Math.abs(age) <= tolerance) return []
  return [
    age > 0
      ? found(
          'old',
          WARN,
          m['site.tools.webhookSignatureChecker.find.oldTitle']({ age: webhookAgeText(age) }),
          m['site.tools.webhookSignatureChecker.find.oldLine']({ minutes }),
        )
      : found(
          'ahead',
          WARN,
          m['site.tools.webhookSignatureChecker.find.aheadTitle'](),
          m['site.tools.webhookSignatureChecker.find.aheadLine']({ minutes }),
        ),
  ]
}

const asideFindings = ({ request }: WebhookVerdict): WebhookFinding[] => {
  const { format, aside } = request
  const { INFO } = SITE_TOOL_FINDING_KINDS
  const schemes = [...new Set(aside)]
  if (schemes.length === 0) return []
  return [
    format.shape === WEBHOOK_SHAPES.PAIRS
      ? found(
          'aside',
          INFO,
          m['site.tools.webhookSignatureChecker.find.asideTestTitle'](),
          m['site.tools.webhookSignatureChecker.find.asideTestLine']({
            name: webhookNameOf(format),
          }),
        )
      : found(
          'aside',
          INFO,
          m['site.tools.webhookSignatureChecker.find.asideKeyTitle']({
            schemes: schemes.join(', '),
          }),
          m['site.tools.webhookSignatureChecker.find.asideKeyLine'](),
        ),
  ]
}

export const webhookHeaderFindings = (verdict: WebhookVerdict): WebhookFinding[] => {
  const { request, secret, received } = verdict
  const facts = { name: webhookNameOf(request.format), code: '' }
  const { BAD } = SITE_TOOL_FINDING_KINDS
  const notes = secret.notes.flatMap((note) =>
    faced(
      `secret-${note}`,
      WEBHOOK_SECRET_KINDS[note] ?? BAD,
      WEBHOOK_SECRET_FACES[note],
      facts,
    ),
  )
  const wrong = notes.filter(({ kind }) => kind === BAD)
  const small = notes.filter(({ kind }) => kind !== BAD)
  const explained = wrong.length > 0 && !received
  return [
    ...wrong,
    ...(explained ? [] : signatureFindings(verdict)),
    ...timeFindings(verdict),
    ...small,
    ...asideFindings(verdict),
  ]
}

const writtenFace = (writing: WebhookWriting, format: WebhookFormat): WebhookFace | undefined => {
  const inHex = format.spelling === WEBHOOK_SPELLINGS.HEX
  if (format.id === WEBHOOK_FORMAT_IDS.OTHER) return undefined
  if (writing === WEBHOOK_WRITINGS.BASE64) return inHex ? WEBHOOK_WRITING_FACES[writing] : undefined
  if (writing === WEBHOOK_WRITINGS.HEX) return inHex ? undefined : WEBHOOK_WRITING_FACES[writing]
  if (writing === WEBHOOK_WRITINGS.CAPITALS && !inHex) {
    return WEBHOOK_WRITING_FACES[WEBHOOK_WRITINGS.HEX]
  }
  return WEBHOOK_WRITING_FACES[writing]
}

export const webhookOwnFindings = (verdict: WebhookVerdict): WebhookFinding[] => {
  const { request, own, received } = verdict
  if (!own) return []
  const { GOOD, BAD, WARN, INFO } = SITE_TOOL_FINDING_KINDS
  const { writing, match, digest } = own
  const facts = { name: webhookNameOf(request.format), code: '' }
  if (!digest) return faced(`own-${writing}`, BAD, WEBHOOK_WRITING_FACES[writing], facts)
  if (!match) {
    return [
      found(
        'own-none',
        BAD,
        m['site.tools.webhookSignatureChecker.find.ownNoneTitle'](),
        m['site.tools.webhookSignatureChecker.find.ownNoneLine'](),
      ),
    ]
  }
  if (request.format.id === WEBHOOK_FORMAT_IDS.OTHER && !received) {
    return [
      found(
        'own-found',
        INFO,
        m['site.tools.webhookSignatureChecker.find.ownFoundTitle'](),
        recipeLine(match, writing),
      ),
    ]
  }
  const slips = slipsOf(likeReceived(request.format, received), match, BAD)
  if (slips.length > 0) return slips
  const face = writtenFace(writing, request.format)
  if (face) {
    return faced(`own-${writing}`, writing === WEBHOOK_WRITINGS.CAPITALS ? WARN : BAD, face, facts)
  }
  return [
    found(
      'own-right',
      GOOD,
      m['site.tools.webhookSignatureChecker.find.ownRightTitle'](),
      m['site.tools.webhookSignatureChecker.find.ownRightLine'](),
    ),
  ]
}

const momentOf = (time: string, inMilliseconds: boolean): string => {
  const date = new Date(Number(time) * (inMilliseconds ? 1 : WEBHOOK_MS_PER_SECOND))
  return Number.isNaN(date.getTime())
    ? time
    : date.toISOString().replace(WEBHOOK_TIME_TEXT, '$1 $2')
}

const shortened = (text: string): string => {
  const line = text.slice(0, WEBHOOK_SHORT_TEXT + 1).replace(WEBHOOK_SPACES_ANY, ' ')
  return line.length > WEBHOOK_SHORT_TEXT ? `${line.slice(0, WEBHOOK_SHORT_TEXT)}...` : line
}

export const webhookRows = (verdict: WebhookVerdict): PropertyListItem[] => {
  const { request, age, inMilliseconds, expected, signed } = verdict
  const { format, time } = request
  const isOther = format.id === WEBHOOK_FORMAT_IDS.OTHER
  return [
    {
      id: 'format',
      label: m['site.tools.webhookSignatureChecker.rowFormat'](),
      value: isOther
        ? m['site.tools.webhookSignatureChecker.other']()
        : webhookNameOf(format),
    },
    ...(age === null
      ? []
      : [
          {
            id: 'time',
            label: m['site.tools.webhookSignatureChecker.rowTime'](),
            value: m['site.tools.webhookSignatureChecker.timeValue']({
              time: momentOf(time, inMilliseconds),
              age: webhookAgeText(age),
            }),
            whole: true,
          },
        ]),
    ...(isOther
      ? []
      : [
          {
            id: 'text',
            label: m['site.tools.webhookSignatureChecker.rowText'](),
            value: shortened(signed),
            mono: true,
            whole: true,
          },
        ]),
    ...(expected
      ? [
          {
            id: 'expected',
            label: m['site.tools.webhookSignatureChecker.rowSignature'](),
            copy: expected,
            field: true,
          },
        ]
      : []),
  ]
}

import {
  EML_ADDRESS_IN_NAME,
  EML_ALIGNMENTS,
  EML_ALIGNMENT_ORDER,
  EML_BODY_STATES,
  EML_CHECKS_NAMED,
  EML_FINDING_IDS,
  EML_KIND_ORDER,
  EML_LEAVE_HEADERS,
  EML_LISTED_MOST,
  EML_NO_VALUES,
  EML_OLD_ALGORITHM,
  EML_PIXEL,
  EML_RISKS,
  EML_SEAL_KINDS,
  EML_SHA256_ENDING,
  EML_SINGLE_HEADERS,
  EML_VERDICTS,
} from '@/constants/eml'
import {
  EML_LIMIT_TEXTS,
  emlLinkText,
  EML_SEAL_NAMES,
  EML_SERVER_UNKNOWN,
} from '@/constants/eml-finding-texts'
import type {
  EmlBodyCheck,
  EmlFinding,
  EmlMessage,
  EmlReport,
  EmlValues,
} from '@/types/interfaces/eml'
import { GMAIL_CLIP_BYTES, HTML_EMAIL_PICTURE_KINDS } from '@/constants/html-email'
import type { HtmlEmailScan, HtmlToken } from '@/types/interfaces/html-email'
import { htmlEmailPictureKind, htmlEmailScan } from '@/lib/html-email-scan'
import { emlAlignment, emlDomainOf, emlShared } from '@/lib/eml-fields'
import { emailHostOf, emailLinkShows } from '@/lib/html-email-check'
import type { SiteToolFindingKind } from '@/types/types/site-tools'
import { emailKilobytes, emailNumber } from '@/lib/html-email-size'
import type { EmlBodyState, EmlFindingId } from '@/types/types/eml'
import { SITE_TOOL_FINDING_KINDS } from '@/constants/site-tools'
import { emlTopResults, emlVerdict } from '@/lib/eml-verdict'
import { emailPicturesBlocked } from '@/lib/site-tool-email'
import { htmlAttribute } from '@/lib/html-email-tokens'
import { domainLetters } from '@/lib/domain-letters'
import { bytesOfText } from '@/lib/site-tool-bytes'
import { cssInline } from '@/lib/html-email-css'

const ids = EML_FINDING_IDS

const { GOOD, WARN, BAD, INFO } = SITE_TOOL_FINDING_KINDS

const finding = (
  id: EmlFindingId,
  kind: SiteToolFindingKind,
  values: Partial<EmlValues> = {},
): EmlFinding => ({ id, kind, values: { ...EML_NO_VALUES, ...values } })

const when = (holds: boolean, given: () => EmlFinding): EmlFinding[] => (holds ? [given()] : [])

const some = (list: string[]): string => [...new Set(list)].slice(0, EML_LISTED_MOST).join(', ')

const fromOf = ({ from }: EmlMessage): string => emlDomainOf(from[0]?.address ?? '')

const fileFindings = ({ isCut, isMailbox, isBounce, limits }: EmlMessage): EmlFinding[] => [
  ...when(isCut, () => finding(ids.CUT, WARN)),
  ...when(isMailbox, () => finding(ids.MAILBOX, INFO)),
  ...when(isBounce, () => finding(ids.BOUNCE, INFO)),
  ...when(limits.length > 0, () =>
    finding(ids.LIMITS, INFO, { list: limits.map((limit) => EML_LIMIT_TEXTS[limit]()).join(', ') }),
  ),
]

const headerFindings = ({ headers, moment, messageId }: EmlMessage): EmlFinding[] => {
  const counts = new Map<string, number>()
  for (const { key } of headers) counts.set(key, (counts.get(key) ?? 0) + 1)
  const names = new Map(headers.map(({ key, name }) => [key, name]))
  const twice = EML_SINGLE_HEADERS.filter((key) => (counts.get(key) ?? 0) > 1)
  return [
    ...when(twice.length > 0, () =>
      finding(ids.TWICE, WARN, { list: twice.map((key) => names.get(key) ?? key).join(', ') }),
    ),
    ...when(!moment, () => finding(ids.DATE_MISSING, WARN)),
    ...when(!messageId, () => finding(ids.ID_MISSING, WARN)),
  ]
}

const senderFindings = (message: EmlMessage): EmlFinding[] => {
  const domain = fromOf(message)
  if (!domain) return [finding(ids.FROM_MISSING, BAD)]
  const shown = EML_ADDRESS_IN_NAME.exec(message.from[0]?.name ?? '')
  const letters = domainLetters(domain)
  const answers = message.replyTo.map(({ address }) => emlDomainOf(address)).filter(Boolean)
  const other = answers.find((reply) => emlAlignment(domain, reply) === EML_ALIGNMENTS.NONE)
  return [
    ...when(
      shown !== null &&
        emlAlignment(domain, (shown[1] ?? '').toLowerCase()) === EML_ALIGNMENTS.NONE,
      () => finding(ids.FROM_NAME, WARN, { name: shown?.[0] ?? '', domain }),
    ),
    ...when(letters.isForeign, () =>
      finding(ids.FROM_FOREIGN, letters.isMixed ? WARN : INFO, { domain, other: letters.domain }),
    ),
    ...when(other !== undefined, () => finding(ids.REPLY_OTHER, WARN, { domain, other })),
  ]
}

const isLocal = ({ hops, checks, signatures }: EmlMessage): boolean =>
  hops.length === 0 && signatures.length === 0 && checks.every(({ results }) => !results.length)

const checkFindings = (message: EmlMessage): EmlFinding[] => {
  if (isLocal(message)) return [finding(ids.LOCAL, INFO)]
  const domain = fromOf(message)
  const results = emlTopResults(message.checks)
  const verdict = emlVerdict(results, domain)
  const values = {
    domain,
    name: message.checks[0]?.server || EML_SERVER_UNKNOWN(),
    list: some(
      results
        .filter(({ method }) => EML_CHECKS_NAMED.includes(method))
        .map(({ method, result }) => `${method}=${result}`),
    ),
  }
  if (!domain) return []
  if (verdict === EML_VERDICTS.PASSED) return [finding(ids.CHECKS_PASSED, GOOD, values)]
  if (verdict === EML_VERDICTS.FAILED) return [finding(ids.CHECKS_FAILED, BAD, values)]
  return verdict === EML_VERDICTS.OPEN
    ? [finding(ids.CHECKS_MIXED, WARN, values)]
    : [finding(ids.CHECKS_MISSING, INFO, values)]
}

const signatureFindings = (message: EmlMessage): EmlFinding[] => {
  const { signatures } = message
  const domain = fromOf(message)
  const [best] = signatures.toSorted(
    (one, other) =>
      EML_ALIGNMENT_ORDER.indexOf(one.alignment) - EML_ALIGNMENT_ORDER.indexOf(other.alignment),
  )
  if (!best) return isLocal(message) ? [] : [finding(ids.UNSIGNED, WARN)]
  const isOld = !signatures.some(({ algorithm }) => algorithm !== EML_OLD_ALGORITHM)
  const partly = signatures.find(({ length }) => length !== null)
  const values = { domain, other: best.domain }
  const fit = {
    [EML_ALIGNMENTS.SAME]: () => finding(ids.SIGNED, GOOD, values),
    [EML_ALIGNMENTS.RELATED]: () => finding(ids.SIGNED, GOOD, values),
    [EML_ALIGNMENTS.SIBLING]: () =>
      finding(ids.SIGNED_SIBLING, INFO, { ...values, name: emlShared(domain, best.domain) }),
    [EML_ALIGNMENTS.NONE]: () => finding(ids.SIGNED_OTHER, WARN, values),
  }[best.alignment]
  return [
    ...when(isOld, () => finding(ids.SIGNED_OLD, WARN, values)),
    ...when(!isOld && domain !== '', fit),
    ...when(partly !== undefined, () =>
      finding(ids.SIGNED_PARTLY, WARN, {
        other: partly?.domain,
        count: emailNumber(partly?.length ?? 0),
      }),
    ),
  ]
}

const leaveFindings = ({ leave, signatures }: EmlMessage): EmlFinding[] => {
  if (!leave) return [finding(ids.LEAVE_MISSING, INFO)]
  if (!leave.isOneClick) return [finding(ids.ONE_CLICK_MISSING, WARN)]
  if (leave.web.length === 0) return [finding(ids.ONE_CLICK_BROKEN, WARN)]
  return signatures.some(({ covers }) => EML_LEAVE_HEADERS.every((name) => covers.includes(name)))
    ? [finding(ids.ONE_CLICK, GOOD)]
    : [finding(ids.ONE_CLICK_UNSIGNED, WARN)]
}

const sealFindings = ({ seal }: EmlMessage): EmlFinding[] => {
  if (!seal) return []
  const values = { name: EML_SEAL_NAMES[seal] }
  if (seal === EML_SEAL_KINDS.SMIME_PACKED) return [finding(ids.SEAL_PACKED, INFO, values)]
  return seal === EML_SEAL_KINDS.SMIME_SEALED || seal === EML_SEAL_KINDS.PGP_SEALED
    ? [finding(ids.SEALED, INFO, values)]
    : [finding(ids.SEAL_UNCHECKED, INFO, values)]
}

const bodyFindings = ({ html, text, seal, longLines, charsets }: EmlMessage): EmlFinding[] => {
  const size = html === null ? 0 : bytesOfText(html).length
  return [
    ...when(html !== null && text === null, () => finding(ids.HTML_ONLY, WARN)),
    ...when(html === null && text !== null, () => finding(ids.TEXT_ONLY, INFO)),
    ...when(html === null && text === null && !seal, () => finding(ids.NO_BODY, INFO)),
    ...when(size > GMAIL_CLIP_BYTES, () =>
      finding(ids.HTML_LARGE, WARN, {
        size: emailKilobytes(size),
        other: emailKilobytes(GMAIL_CLIP_BYTES),
      }),
    ),
    ...when(longLines > 0, () => finding(ids.LINES_LONG, WARN, { count: emailNumber(longLines) })),
    ...when(charsets.length > 0, () =>
      finding(ids.CHARSET_UNKNOWN, WARN, { list: some(charsets) }),
    ),
  ]
}

const pixelSize = (token: HtmlToken, name: string): string =>
  cssInline(htmlAttribute(token, 'style') ?? '').find(({ name: written }) => written === name)
    ?.value ??
  htmlAttribute(token, name) ??
  ''

const isPixel = (token: HtmlToken): boolean =>
  token.name === 'img' &&
  htmlEmailPictureKind(htmlAttribute(token, 'src') ?? '') === HTML_EMAIL_PICTURE_KINDS.OUTSIDE &&
  EML_PIXEL.test(pixelSize(token, 'width')) &&
  EML_PIXEL.test(pixelSize(token, 'height'))

const contentFindings = (scan: HtmlEmailScan, blocked: number): EmlFinding[] => {
  const pixels = scan.tags.filter(isPixel)
  const hosts = pixels.flatMap((token) => emailHostOf(htmlAttribute(token, 'src') ?? '') ?? [])
  const links = scan.links.flatMap((link) => {
    const shown = emailLinkShows(link)
    return shown ? [emlLinkText(shown, emailHostOf(link.href) ?? '')] : []
  })
  return [
    ...when(links.length > 0, () =>
      finding(ids.LINK_OTHER, WARN, { count: emailNumber(links.length), list: some(links) }),
    ),
    ...when(blocked > 0, () =>
      finding(ids.PICTURES_OUTSIDE, INFO, { count: emailNumber(blocked) }),
    ),
    ...when(pixels.length > 0, () =>
      finding(ids.PIXEL, INFO, { count: emailNumber(pixels.length), list: some(hosts) }),
    ),
  ]
}

const attachmentFindings = ({ files }: EmlMessage): EmlFinding[] => {
  const risky = files.filter(({ risks }) => risks.length > 0)
  const isBad = risky.some(({ risks }) =>
    [EML_RISKS.REVERSED, EML_RISKS.DOUBLE, EML_RISKS.PROGRAM].some((risk) => risks.includes(risk)),
  )
  return when(risky.length > 0, () =>
    finding(ids.FILE_RISKY, isBad ? BAD : WARN, {
      count: emailNumber(risky.length),
      list: some(risky.map(({ name }) => name)),
    }),
  )
}

export const emlBodyFindings = (checks: EmlBodyCheck[]): EmlFinding[] => {
  const domainsOf = (wanted: EmlBodyState) =>
    checks.filter(({ state }) => state === wanted).map(({ domain }) => domain)
  const same = domainsOf(EML_BODY_STATES.SAME)
  const changed = domainsOf(EML_BODY_STATES.CHANGED)
  return [
    ...when(changed.length > 0, () => finding(ids.BODY_CHANGED, WARN, { list: some(changed) })),
    ...when(same.length > 0, () => finding(ids.BODY_SAME, GOOD, { list: some(same) })),
  ]
}

export const emlInOrder = (findings: EmlFinding[]): EmlFinding[] =>
  findings.toSorted(
    (one, other) => EML_KIND_ORDER.indexOf(one.kind) - EML_KIND_ORDER.indexOf(other.kind),
  )

export const isEmlBodySigned = ({ signatures }: EmlMessage): boolean =>
  signatures.some(({ hash, algorithm }) => hash !== '' && algorithm.endsWith(EML_SHA256_ENDING))

export const emlReport = (message: EmlMessage): EmlReport => {
  const scan = message.html === null ? null : htmlEmailScan(message.html)
  const blocked = scan ? emailPicturesBlocked(scan) : 0
  return {
    message,
    scan,
    blocked,
    findings: [
      ...checkFindings(message),
      ...attachmentFindings(message),
      ...senderFindings(message),
      ...signatureFindings(message),
      ...(scan ? contentFindings(scan, blocked) : []),
      ...sealFindings(message),
      ...bodyFindings(message),
      ...leaveFindings(message),
      ...headerFindings(message),
      ...fileFindings(message),
    ],
  }
}

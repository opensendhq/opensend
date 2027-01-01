import {
  EML_ATTACHMENT,
  EML_BASE64,
  EML_CHOICE_TYPE,
  EML_FLOWED,
  EML_HTML_TYPE,
  EML_ID_MARKS,
  EML_LIMITS,
  EML_LINE_ENDS,
  EML_MESSAGE_TYPES,
  EML_PARTS_PREFIX,
  EML_QUOTED,
  EML_QUOTE_DEPTH,
  EML_SIGNATURE_LINE,
  EML_TEXT_MOST,
  EML_TEXT_TYPE,
  EML_YES,
} from '@/constants/eml'
import type { EmlBodies, EmlFile, EmlPart, EmlReading } from '@/types/interfaces/eml'
import { emlCleanName, emlMessageName, emlPartName, emlRisks } from '@/lib/eml-files'
import type { SiteToolBytes } from '@/types/types/site-tool-bytes'
import { fileText, guessedText, textIn } from '@/lib/text-bytes'
import { TEXT_PLAIN_CHARSETS } from '@/constants/text-bytes'
import { emlHeader, emlHeaders } from '@/lib/eml-parts'
import { htmlEmailText } from '@/lib/html-email-text'
import { htmlEmailScan } from '@/lib/html-email-scan'
import { emlLine, emlOneLine } from '@/lib/eml-words'
import { htmlEscaped } from '@/lib/html-entities'
import { decodedBytes } from '@/lib/eml-bytes'

const isEncoded = ({ encoding }: EmlPart): boolean =>
  encoding === EML_BASE64 || encoding === EML_QUOTED

const partBytes = ({ bytes }: EmlReading, part: EmlPart): SiteToolBytes =>
  decodedBytes(bytes.subarray(part.from, part.to), part.encoding)

const textOf = (reading: EmlReading, part: EmlPart): string => {
  const bytes = partBytes(reading, part)
  const charset = emlOneLine(part.params.get('charset') ?? '').toLowerCase()
  if ((reading.isPasted && !isEncoded(part)) || TEXT_PLAIN_CHARSETS.includes(charset)) {
    return part.type === EML_HTML_TYPE
      ? (fileText(bytes) ?? guessedText(bytes))
      : guessedText(bytes)
  }
  const text = textIn(bytes, charset)
  if (text === null) reading.charsets.add(charset)
  return text ?? guessedText(bytes)
}

export const emlUnflowed = (text: string, dropsBlank: boolean): string => {
  const out: string[] = []
  let held: string[] = []
  let depth = 0
  const flush = () => {
    if (held.length > 0) out.push(`${depth > 0 ? `${'>'.repeat(depth)} ` : ''}${held.join('')}`)
    held = []
  }
  for (const line of text.split('\n')) {
    const marks = EML_QUOTE_DEPTH.exec(line)?.[0].length ?? 0
    const content = line.startsWith(' ', marks) ? line.slice(marks + 1) : line.slice(marks)
    const isSignature = content === EML_SIGNATURE_LINE
    if (marks !== depth || isSignature) flush()
    depth = marks
    const isSoft = content.endsWith(' ') && !isSignature
    held.push(isSoft && dropsBlank ? content.slice(0, -1) : content)
    if (!isSoft) flush()
  }
  flush()
  return out.join('\n')
}

const bodyText = (reading: EmlReading, part: EmlPart): string => {
  const whole = textOf(reading, part)
  if (whole.length > EML_TEXT_MOST) reading.limits.add(EML_LIMITS.TEXT)
  const text = whole.slice(0, EML_TEXT_MOST).replace(EML_LINE_ENDS, '\n')
  const isFlowed = (part.params.get('format') ?? '').toLowerCase() === EML_FLOWED
  return isFlowed && part.type === EML_TEXT_TYPE
    ? emlUnflowed(text, (part.params.get('delsp') ?? '').toLowerCase() === EML_YES)
    : text
}

const isHolder = ({ type, children }: EmlPart): boolean =>
  type.startsWith(EML_PARTS_PREFIX) && children.length > 0

const isBody = ({ type, disposition, given }: EmlPart, isFirst: boolean): boolean => {
  const isText =
    type === EML_TEXT_TYPE || type === EML_HTML_TYPE || type.startsWith(EML_PARTS_PREFIX)
  return isText && disposition !== EML_ATTACHMENT && (!given || isFirst)
}

const textAsHtml = (text: string): string =>
  text.trim() ? `<div style="white-space:pre-wrap">${htmlEscaped(text)}</div>` : ''

const htmlAsText = (html: string): string => htmlEmailText(htmlEmailScan(html))

const joinedBodies = (all: EmlBodies[]): EmlBodies => {
  const given = all.filter(({ html, text }) => html !== null || text !== null)
  const [only] = given
  if (given.length < 2) return only ?? { html: null, text: null }
  return {
    html: given.some(({ html }) => html !== null)
      ? given.map(({ html, text }) => html ?? textAsHtml(text ?? '')).join('\n')
      : null,
    text: given.some(({ text }) => text !== null)
      ? given.map(({ html, text }) => text ?? htmlAsText(html ?? '')).join('\n')
      : null,
  }
}

const chosenBodies = (all: EmlBodies[]): EmlBodies => ({
  html: all.findLast(({ html }) => html !== null)?.html ?? null,
  text: all.find(({ text }) => text !== null)?.text ?? null,
})

export const emlBodies = (reading: EmlReading, part: EmlPart, isFirst: boolean): EmlBodies => {
  if (isHolder(part)) {
    const isChoice = part.type === EML_CHOICE_TYPE
    const all = part.children.map((child, index) =>
      emlBodies(reading, child, isChoice || index === 0),
    )
    return isChoice ? chosenBodies(all) : joinedBodies(all)
  }
  if (!isBody(part, isFirst) || part.from >= part.to) return { html: null, text: null }
  const text = bodyText(reading, part)
  if (!text.trim()) return { html: null, text: null }
  return part.type === EML_HTML_TYPE ? { html: text, text: null } : { html: null, text }
}

const nameInside = (bytes: SiteToolBytes): string =>
  emlMessageName(emlLine(emlHeader(emlHeaders(bytes, 0, bytes.length).headers, 'subject')))

const fileOf = (reading: EmlReading, part: EmlPart): EmlFile => {
  const { id, type, given } = part
  const bytes = partBytes(reading, part)
  const isMessage = EML_MESSAGE_TYPES.includes(type)
  const name =
    emlCleanName(given) || (isMessage && nameInside(bytes)) || emlPartName(type, id || '1')
  return {
    id,
    name,
    given,
    type,
    contentId: part.contentId.replace(EML_ID_MARKS, ''),
    bytes,
    isPasted: reading.isPasted && !isEncoded(part),
    isMessage,
    isShown: false,
    risks: emlRisks(given, name, type, bytes),
  }
}

export const emlFiles = (reading: EmlReading, part: EmlPart, isFirst: boolean): EmlFile[] => {
  if (isHolder(part)) {
    const isChoice = part.type === EML_CHOICE_TYPE
    return part.children.flatMap((child, index) =>
      emlFiles(reading, child, isChoice || index === 0),
    )
  }
  return isBody(part, isFirst) ? [] : [fileOf(reading, part)]
}

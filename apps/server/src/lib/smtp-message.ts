import {
  DASHBOARD_ATTACHMENTS_MAX,
  DASHBOARD_EMAIL_HEADER_NAME,
  DASHBOARD_EMAIL_HEADER_VALUE,
  DASHBOARD_EMAIL_HEADERS_MAX,
  DASHBOARD_EMAIL_RESERVED_HEADERS,
} from '@repo/api/constants/dashboard-emails'
import {
  DASHBOARD_SMTP_IDEMPOTENCY_HEADER,
  DASHBOARD_SMTP_TOPIC_HEADER,
} from '@repo/api/constants/dashboard-smtp'
import { givenContentIdOf, htmlNamesContentId, lenientContentIds } from '@repo/api/content-ids'
import { referencesWithin } from '@repo/api/mail-text'
import { simpleParser } from 'mailparser'
import type { AddressObject, Attachment, EmailAddress, ParsedMail } from 'mailparser'
import { createHash } from 'node:crypto'
import {
  SMTP_BASE64,
  SMTP_CONTENT_HEADERS,
  SMTP_FILENAME_SAFE,
  SMTP_FILENAME_UNSAFE,
  SMTP_HASH,
  SMTP_HEADER_COLON,
  SMTP_HEADER_FOLD,
  SMTP_HEX,
  SMTP_INSTRUCTION_HEADERS,
  SMTP_LINE_BREAKS,
  SMTP_NAME_ESCAPED,
  SMTP_NAME_ESCAPES,
  SMTP_PARSER,
  SMTP_PLAIN_NAME,
  SMTP_QUOTE,
  SMTP_REFERENCES_HEADER,
  SMTP_REFERENCES_MAX,
  SMTP_SPACE,
  SMTP_SPLIT_KEY_LENGTH,
  SMTP_SPLIT_KEY_SEPARATOR,
  smtpAttachmentName,
} from '#server/constants/smtp'
import type {
  SmtpAttachmentInput,
  SmtpEmailInput,
  SmtpEnvelope,
  SmtpLetter,
} from '#server/types/interfaces/smtp'

const flatAddresses = (entries: EmailAddress[]): string[] =>
  entries.flatMap((entry) => {
    if (entry.group) return flatAddresses(entry.group)
    return entry.address ? [entry.address] : []
  })

const addressesOf = (field: AddressObject | AddressObject[] | undefined): string[] => {
  if (!field) return []
  const objects = Array.isArray(field) ? field : [field]
  return objects.flatMap((object) => flatAddresses(object.value))
}

const senderOf = (mail: ParsedMail): string | undefined => {
  const first = mail.from?.value.find((entry) => entry.address)
  if (!first?.address) return undefined
  const name = first.name.replace(SMTP_LINE_BREAKS, SMTP_SPACE).trim()
  if (!name) return first.address
  const shown = SMTP_PLAIN_NAME.test(name)
    ? name
    : `${SMTP_QUOTE}${name.replace(SMTP_NAME_ESCAPES, SMTP_NAME_ESCAPED)}${SMTP_QUOTE}`
  return `${shown} <${first.address}>`
}

const unfolded = (line: string): string => {
  const at = line.indexOf(SMTP_HEADER_COLON)
  return line
    .slice(at + 1)
    .replace(SMTP_HEADER_FOLD, SMTP_SPACE)
    .trim()
}

const valueOf = (lower: string, line: string): string => {
  const value = unfolded(line)
  return lower === SMTP_REFERENCES_HEADER ? referencesWithin(value, SMTP_REFERENCES_MAX) : value
}

const instructionOf = (mail: ParsedMail, name: string): string | undefined => {
  const wanted = name.toLowerCase()
  const found = mail.headerLines.find((header) => header.key === wanted)
  const value = found ? unfolded(found.line) : ''
  return value || undefined
}

const headersOf = (mail: ParsedMail): Record<string, string> | undefined => {
  const kept: Record<string, string> = {}
  const seen = new Set<string>()
  for (const header of mail.headerLines) {
    if (seen.size >= DASHBOARD_EMAIL_HEADERS_MAX) break
    const at = header.line.indexOf(SMTP_HEADER_COLON)
    const name = header.line.slice(0, Math.max(at, 0)).trim()
    const lower = name.toLowerCase()
    const value = valueOf(lower, header.line)
    const passed =
      at > 0 &&
      !seen.has(lower) &&
      !SMTP_INSTRUCTION_HEADERS.has(lower) &&
      !lower.startsWith(SMTP_CONTENT_HEADERS) &&
      !DASHBOARD_EMAIL_RESERVED_HEADERS.includes(lower) &&
      DASHBOARD_EMAIL_HEADER_NAME.test(name) &&
      DASHBOARD_EMAIL_HEADER_VALUE.test(value)
    if (!passed) continue
    seen.add(lower)
    kept[name] = value
  }
  return seen.size > 0 ? kept : undefined
}

const attachmentOf = (
  file: Attachment,
  index: number,
  contentId: string | undefined,
): SmtpAttachmentInput => {
  const named = (file.filename ?? '').replace(SMTP_FILENAME_UNSAFE, SMTP_FILENAME_SAFE).trim()
  return {
    filename: named || smtpAttachmentName(index + 1),
    content: file.content.toString(SMTP_BASE64),
    ...(file.contentType ? { contentType: file.contentType } : {}),
    ...(contentId ? { contentId } : {}),
  }
}

const shownIdOf = (file: Attachment, html: string | undefined): string | undefined => {
  const id = givenContentIdOf(file.cid ?? file.contentId)
  return id && html !== undefined && htmlNamesContentId(html, id) ? id : undefined
}

const splitKeyOf = (key: string, address: string): string =>
  `${key}${SMTP_SPLIT_KEY_SEPARATOR}${createHash(SMTP_HASH)
    .update(address.toLowerCase())
    .digest(SMTP_HEX)
    .slice(0, SMTP_SPLIT_KEY_LENGTH)}`

const listOrNothing = (addresses: string[]): string[] | undefined =>
  addresses.length > 0 ? addresses : undefined

export const lettersOf = async (raw: Buffer, envelope: SmtpEnvelope): Promise<SmtpLetter[]> => {
  const mail = await simpleParser(raw, SMTP_PARSER)
  const lower = (address: string): string => address.toLowerCase()
  const inTo = new Set(addressesOf(mail.to).map(lower))
  const inCc = new Set(addressesOf(mail.cc).map(lower))
  const wanted = envelope.recipients
  const to = wanted.filter((address) => inTo.has(lower(address)))
  const cc = wanted.filter((address) => !inTo.has(lower(address)) && inCc.has(lower(address)))
  const bcc = wanted.filter((address) => !inTo.has(lower(address)) && !inCc.has(lower(address)))
  const given = typeof mail.html === 'string' && mail.html ? mail.html : undefined
  const fits = mail.attachments.length <= DASHBOARD_ATTACHMENTS_MAX
  const shown = lenientContentIds(
    given,
    mail.attachments.map((file) => (fits ? shownIdOf(file, given) : undefined)),
  )
  const html = shown.html
  const attachments = mail.attachments.map((file, index) =>
    attachmentOf(file, index, shown.ids[index]),
  )
  const key = instructionOf(mail, DASHBOARD_SMTP_IDEMPOTENCY_HEADER)
  const base: SmtpEmailInput = {
    from: senderOf(mail),
    to: [],
    replyTo: addressesOf(mail.replyTo)[0],
    subject: mail.subject || undefined,
    html,
    text: mail.text || undefined,
    headers: headersOf(mail),
    attachments: attachments.length > 0 ? attachments : undefined,
    topicId: instructionOf(mail, DASHBOARD_SMTP_TOPIC_HEADER),
  }
  if (to.length > 0) {
    return [
      {
        input: { ...base, to, cc: listOrNothing(cc), bcc: listOrNothing(bcc), idempotencyKey: key },
        recipient: null,
      },
    ]
  }
  if (cc.length > 0) {
    return [{ input: { ...base, to: cc, bcc: listOrNothing(bcc), idempotencyKey: key }, recipient: null }]
  }
  return wanted.map((address) => ({
    input: { ...base, to: [address], idempotencyKey: key ? splitKeyOf(key, address) : undefined },
    recipient: address,
  }))
}

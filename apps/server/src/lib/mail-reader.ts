import { givenContentIdOf } from '@repo/api/content-ids'
import type {
  DashboardMailAuthor,
  DashboardMailField,
  DashboardMailFile,
} from '@repo/api/types/interfaces/dashboard-host'
import type { DashboardHostMailReads } from '@repo/api/types/types/dashboard-host'
import { simpleParser } from 'mailparser'
import type { Attachment, EmailAddress, HeaderLines } from 'mailparser'
import {
  MAIL_READER_FILE_TYPE,
  MAIL_READER_INLINE,
  MAIL_READER_PARSER,
} from '#server/constants/mail-reader'
import {
  SMTP_FILENAME_SAFE,
  SMTP_FILENAME_UNSAFE,
  SMTP_HEADER_COLON,
  SMTP_HEADER_FOLD,
  SMTP_LINE_BREAKS,
  SMTP_RAW,
  SMTP_SPACE,
  SMTP_TEXT,
  smtpAttachmentName,
} from '#server/constants/smtp'

const fieldOf = ({ line }: HeaderLines[number]): DashboardMailField[] => {
  const text = Buffer.from(line, SMTP_RAW).toString(SMTP_TEXT)
  const at = text.indexOf(SMTP_HEADER_COLON)
  const name = text.slice(0, Math.max(at, 0)).trim().toLowerCase()
  if (!name) return []
  const value = text
    .slice(at + 1)
    .replace(SMTP_HEADER_FOLD, SMTP_SPACE)
    .trim()
  return [{ name, value }]
}

const authorsOf = (entries: readonly EmailAddress[]): DashboardMailAuthor[] =>
  entries.flatMap(({ address, name, group }) => {
    if (group) return authorsOf(group)
    if (!address) return []
    return [{ email: address, name: name.replace(SMTP_LINE_BREAKS, SMTP_SPACE).trim() || null }]
  })

const fileOf = (file: Attachment, index: number): DashboardMailFile => {
  const contentId = givenContentIdOf(file.cid ?? file.contentId) ?? null
  const named = (file.filename ?? '').replace(SMTP_FILENAME_UNSAFE, SMTP_FILENAME_SAFE).trim()
  const disposition = file.contentDisposition?.toLowerCase() ?? ''
  return {
    filename: named || smtpAttachmentName(index + 1),
    contentType: file.contentType || MAIL_READER_FILE_TYPE,
    contentId,
    inline:
      disposition === MAIL_READER_INLINE ||
      (!disposition && Boolean(file.related) && contentId !== null),
    content: new Uint8Array(file.content),
  }
}

export const mailReader = (): DashboardHostMailReads => async (bytes) => {
  try {
    const raw = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    const mail = await simpleParser(raw, MAIL_READER_PARSER)
    return {
      fields: (mail.headerLines ?? []).flatMap(fieldOf),
      from: authorsOf(mail.from?.value ?? []),
      subject: mail.subject ?? '',
      text: mail.text || null,
      html: mail.html || null,
      files: mail.attachments.map(fileOf),
    }
  } catch {
    return null
  }
}

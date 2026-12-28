import {
  DASHBOARD_RESEND_ATTACHMENTS_MESSAGE,
  DASHBOARD_RESEND_BUFFER_TYPE,
  DASHBOARD_RESEND_BYTES_CHUNK,
  DASHBOARD_RESEND_ERRORS,
  DASHBOARD_RESEND_SPACE,
} from '#api/constants/dashboard-resend'
import { DASHBOARD_RESEND_DRAFT_CONTENT_ID } from '#api/constants/dashboard-resend-inboxes'
import { givenContentIdOf, lenientContentIds } from '#api/lib/dashboard/content-ids'
import { resendFault } from '#api/lib/dashboard/resend-faults'
import { resendFilled, resendGiven, resendRecord } from '#api/lib/dashboard/resend-shared'
import type {
  DashboardResendAttachment,
  DashboardResendBuffer,
  DashboardResendFiles,
} from '#api/types/interfaces/dashboard-resend'

const bytesText = (bytes: readonly number[]): string => {
  let text = ''
  for (let start = 0; start < bytes.length; start += DASHBOARD_RESEND_BYTES_CHUNK) {
    text += String.fromCharCode(...bytes.slice(start, start + DASHBOARD_RESEND_BYTES_CHUNK))
  }
  return text
}

const base64Of = (content: unknown): unknown => {
  if (typeof content === 'string') return content.replace(DASHBOARD_RESEND_SPACE, '')
  if (Array.isArray(content)) return btoa(bytesText(content as number[]))
  const buffer: DashboardResendBuffer | null = resendRecord(content)
  if (buffer?.type === DASHBOARD_RESEND_BUFFER_TYPE && Array.isArray(buffer.data)) {
    return btoa(bytesText(buffer.data as number[]))
  }
  return content ?? undefined
}

const wrongFiles = () =>
  resendFault(DASHBOARD_RESEND_ERRORS.INVALID_ATTACHMENT, DASHBOARD_RESEND_ATTACHMENTS_MESSAGE)

const filesGiven = (raw: unknown): DashboardResendAttachment[] | undefined => {
  const given = resendGiven(raw)
  if (given === undefined) return undefined
  if (!Array.isArray(given)) throw wrongFiles()
  return given.map((entry: unknown) => {
    const file: DashboardResendAttachment | null = resendRecord(entry)
    if (!file) throw wrongFiles()
    return file
  })
}

const fileOf = (
  file: DashboardResendAttachment,
  contentId: string | undefined,
): Record<string, unknown> =>
  resendFilled({
    filename: file.filename,
    content: base64Of(file.content),
    path: file.path ?? undefined,
    contentType: file.content_type ?? file.contentType ?? undefined,
    contentId,
  })

export const resendFilesOf = (raw: unknown, html: unknown): DashboardResendFiles => {
  const files = filesGiven(raw)
  if (!files) return { html }
  const named = lenientContentIds(
    typeof html === 'string' ? html : undefined,
    files.map((file) => givenContentIdOf(file.content_id ?? file.contentId)),
  )
  return {
    html: named.html ?? html,
    attachments: files.map((file, index) => fileOf(file, named.ids[index])),
  }
}

export const resendDraftFilesOf = (raw: unknown): Record<string, unknown>[] | undefined =>
  filesGiven(raw)?.map((file) => {
    if (resendGiven(file.content_id ?? file.contentId) !== undefined) {
      throw resendFault(
        DASHBOARD_RESEND_ERRORS.INVALID_ATTACHMENT,
        DASHBOARD_RESEND_DRAFT_CONTENT_ID,
      )
    }
    const { path, ...sent } = fileOf(file, undefined)
    return sent.content ? sent : resendFilled({ ...sent, path })
  })

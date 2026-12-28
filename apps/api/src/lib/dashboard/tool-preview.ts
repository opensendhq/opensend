import {
  DASHBOARD_PREVIEW_CUT,
  DASHBOARD_PREVIEW_LIST_CHARS,
  DASHBOARD_PREVIEW_TEXT_MAX,
  dashboardPreviewMore,
} from '#api/constants/dashboard-ask'
import { DASHBOARD_DOUBTFUL_CHECKS } from '#api/constants/dashboard-inbound'
import { DASHBOARD_SCOPES } from '#api/constants/dashboard-sets'
import { cutText, itemsWithin, plainBodyOf } from '#api/lib/dashboard/mail-text'
import { inboxSenderOf } from '#api/lib/dashboard/thread-people'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import type {
  DashboardInboxDraftRow,
  DashboardInboxEmailRow,
  DashboardInboxFile,
  DashboardInboxRow,
  DashboardInboxThreadRow,
  DashboardLetterBody,
  DashboardLetterShown,
} from '#api/types/interfaces/dashboard-inboxes'

export const mayReadMail = ({ actor }: DashboardContext): boolean =>
  actor.scopes.includes(DASHBOARD_SCOPES.EMAILS_READ)

export const shownText = (given: string): string => {
  const text = given.trim()
  const cut = cutText(text, DASHBOARD_PREVIEW_TEXT_MAX)
  return cut.length < text.length ? `${cut}${DASHBOARD_PREVIEW_CUT}` : cut
}

export const shownList = (items: readonly string[]): string[] => {
  const kept = itemsWithin(items, DASHBOARD_PREVIEW_LIST_CHARS)
  const left = items.length - kept.length
  return left > 0 ? [...kept, dashboardPreviewMore(left)] : kept
}

export const letterShown = (
  inbox: Pick<DashboardInboxRow, 'address' | 'fromName'>,
  { to, cc, bcc, subject }: DashboardLetterShown,
): Record<string, unknown> => ({
  from: inboxSenderOf(inbox),
  to: shownList(to),
  ...(cc.length > 0 ? { cc: shownList(cc) } : {}),
  ...(bcc.length > 0 ? { bcc: shownList(bcc) } : {}),
  subject: shownText(subject),
})

export const bodyShown = ({ html, text }: DashboardLetterBody): string =>
  shownText(html?.trim() ? plainBodyOf(null, html) : (text ?? ''))

export const filesShown = (
  files: readonly Pick<DashboardInboxFile, 'filename'>[],
): Record<string, unknown> =>
  files.length > 0 ? { files: shownList(files.map(({ filename }) => filename)) } : {}

export const answeredShown = ({
  from,
  senderCheck,
}: Pick<DashboardInboxEmailRow, 'from' | 'senderCheck'>): Record<string, unknown> => ({
  inAnswerTo: from,
  ...(senderCheck && DASHBOARD_DOUBTFUL_CHECKS.includes(senderCheck) ? { senderCheck } : {}),
})

export const forwardedShown = ({
  from,
  subject,
}: Pick<DashboardInboxEmailRow, 'from' | 'subject'>): Record<string, unknown> => ({
  forwards: shownText(subject),
  writtenBy: from,
})

export const threadAbout = ({
  subject,
  people,
  emails,
  drafts,
}: Pick<DashboardInboxThreadRow, 'subject' | 'people' | 'emails' | 'drafts'>): Record<
  string,
  unknown
> => ({
  subject: shownText(subject),
  people: shownList(people),
  emails,
  ...(drafts > 0 ? { drafts } : {}),
})

export const draftAbout = (
  draft: Pick<DashboardInboxDraftRow, 'to' | 'subject' | 'html' | 'text'>,
): Record<string, unknown> => ({
  to: shownList(draft.to),
  subject: shownText(draft.subject),
  text: bodyShown(draft),
})

export const inboxAbout = ({
  address,
  name,
}: Pick<DashboardInboxRow, 'address' | 'name'>): Record<string, unknown> => ({
  address,
  ...(name ? { name } : {}),
})

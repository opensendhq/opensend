import {
  DASHBOARD_FORWARD_BANNER,
  DASHBOARD_FORWARD_FRAME,
  DASHBOARD_FORWARD_LINES,
} from '#api/constants/dashboard-inboxes'
import { DASHBOARD_TEXT_LINES } from '#api/constants/dashboard-mail-text'
import { harmlessHtml } from '#api/lib/dashboard/forward-html'
import { plainBodyOf, tidyLines } from '#api/lib/dashboard/mail-text'
import { htmlSafe } from '#api/lib/dashboard/slots'
import type {
  DashboardInboxEmailRow,
  DashboardLetterBody,
} from '#api/types/interfaces/dashboard-inboxes'

const bannerOf = ({ from, to, cc, subject, createdAt }: DashboardInboxEmailRow): string[] => {
  const { FROM, DATE, SUBJECT, TO, CC } = DASHBOARD_FORWARD_LINES
  return [
    DASHBOARD_FORWARD_BANNER,
    `${FROM}: ${from}`,
    `${DATE}: ${new Date(createdAt).toUTCString()}`,
    `${SUBJECT}: ${subject}`,
    `${TO}: ${to.join(', ')}`,
    ...(cc.length > 0 ? [`${CC}: ${cc.join(', ')}`] : []),
  ]
}

const htmlOfText = (text: string): string =>
  text.split(DASHBOARD_TEXT_LINES).map(htmlSafe).join('<br>')

const noteOf = ({ html, text }: DashboardLetterBody): string =>
  html ? html.replace(DASHBOARD_FORWARD_FRAME, '') : htmlOfText(text ?? '')

const textOf = ({ html, text }: DashboardLetterBody): string =>
  text?.trim() ? text : tidyLines(plainBodyOf(null, html))

const originalOf = async (original: DashboardLetterBody, withFiles: boolean): Promise<string> => {
  const shown = original.html ? await harmlessHtml(original.html, withFiles) : null
  return shown ?? htmlOfText(textOf(original))
}

export const forwardedBody = async (
  link: DashboardInboxEmailRow,
  note: DashboardLetterBody,
  original: DashboardLetterBody,
  withFiles: boolean,
): Promise<DashboardLetterBody> => {
  const banner = bannerOf(link)
  const text = [textOf(note), banner.join('\n'), textOf(original)].filter(Boolean).join('\n\n')
  if (!note.html && !original.html) return { html: null, text }
  const written = noteOf(note)
  return {
    html: [
      ...(written ? [`<div>${written}</div><br>`] : []),
      `<div>${banner.map(htmlSafe).join('<br>')}</div><br>`,
      `<div>${await originalOf(original, withFiles)}</div>`,
    ].join(''),
    text,
  }
}

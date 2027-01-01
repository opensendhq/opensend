import { HTML_EMAIL_MOST, HTML_EMAIL_PICTURE_KINDS } from '@/constants/html-email'
import { EMAIL_CLIENT_ORDER } from '@/constants/html-email-support'
import {
  HTML_CHECKER_CLIENT_NAMES,
  HTML_CHECKER_ERRORS,
  HTML_CHECKER_LINE_ENDS,
  HTML_CHECKER_NEAR_COLUMN,
  HTML_CHECKER_TYPE_END,
  HTML_CHECKER_TYPE_MOST,
  HTML_CHECKER_WHOLE,
} from '@/constants/site-tool-html-email-checker'
import { TEXT_NOTHING } from '@/constants/text-bytes'
import { htmlEmailReport } from '@/lib/html-email-check'
import { emailNumber } from '@/lib/html-email-size'
import { htmlEmailPlaces } from '@/lib/html-email-places'
import type {
  HtmlEmailPicture,
  HtmlEmailPlace,
  HtmlEmailReport,
  HtmlEmailScan,
} from '@/types/interfaces/html-email'
import type {
  HtmlCheckerCheck,
  HtmlCheckerLinkRow,
  HtmlCheckerPictureRow,
} from '@/types/interfaces/site-tool-html-email-checker'
import { m } from '@repo/messages/paraglide/messages'

export const htmlCheckerText = (text: string): string => text.replace(HTML_CHECKER_LINE_ENDS, '\n')

const isHtml = ({ scan }: HtmlEmailReport): boolean => scan.tags.length > 0 || scan.document.doctype

export const htmlCheckerCheck = (text: string): HtmlCheckerCheck => {
  if (!text.trim()) return { error: null, report: null }
  if (text.length > HTML_EMAIL_MOST) return { error: HTML_CHECKER_ERRORS.TOO_LARGE, report: null }
  if (text.includes(TEXT_NOTHING)) return { error: HTML_CHECKER_ERRORS.UNREADABLE, report: null }
  if (HTML_CHECKER_WHOLE.test(text)) return { error: HTML_CHECKER_ERRORS.WHOLE, report: null }
  const report = htmlEmailReport(text)
  return isHtml(report)
    ? { error: null, report }
    : { error: HTML_CHECKER_ERRORS.NOT_HTML, report: null }
}

export const htmlCheckerPlaceLabels = (places: HtmlEmailPlace[]): string[] => {
  const isApart =
    new Set(places.map(({ line }) => line)).size === places.length &&
    places.every(({ column }) => column <= HTML_CHECKER_NEAR_COLUMN)
  return places.map(({ line, column }) =>
    isApart
      ? m['site.tools.htmlEmailChecker.line']({ line: emailNumber(line) })
      : m['site.tools.htmlEmailChecker.places']({ line, column }),
  )
}

export const htmlCheckerAppsHead = (feature: string): string[] => [
  feature,
  ...EMAIL_CLIENT_ORDER.map((client) => HTML_CHECKER_CLIENT_NAMES[client]()),
]

export const htmlCheckerAddress = ({ kind, src }: HtmlEmailPicture): string => {
  if (kind === HTML_EMAIL_PICTURE_KINDS.NONE) {
    return m['site.tools.htmlEmailChecker.pictures.noAddress']()
  }
  return kind === HTML_EMAIL_PICTURE_KINDS.DATA
    ? m['site.tools.htmlEmailChecker.pictures.inline']({
        type: src.slice(0, HTML_CHECKER_TYPE_MOST).split(HTML_CHECKER_TYPE_END)[1] ?? '',
      })
    : src
}

export const htmlCheckerLinks = ({ links, starts }: HtmlEmailScan): HtmlCheckerLinkRow[] =>
  links.map((link) => ({ ...link, places: htmlEmailPlaces(starts, [link]) }))

export const htmlCheckerPictures = ({
  pictures,
  grounds,
  starts,
}: HtmlEmailScan): HtmlCheckerPictureRow[] =>
  [
    ...pictures.map((picture) => ({ ...picture, ground: false })),
    ...grounds.map((picture) => ({ ...picture, ground: true })),
  ]
    .toSorted((a, b) => a.from - b.from)
    .map((picture) => ({ ...picture, places: htmlEmailPlaces(starts, [picture]) }))

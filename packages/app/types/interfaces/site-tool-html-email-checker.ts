import type {
  HtmlEmailFeatureUse,
  HtmlEmailLink,
  HtmlEmailPicture,
  HtmlEmailPlace,
  HtmlEmailReport,
} from '@/types/interfaces/html-email'
import type { EmailSupport } from '@/types/types/html-email'
import type {
  HtmlCheckerError,
  HtmlCheckerExampleId,
  HtmlCheckerShow,
} from '@/types/types/site-tool-html-email-checker'
import type { RefObject } from 'react'

export interface HtmlCheckerViews {
  APPS: 'apps'
  PREVIEW: 'preview'
  TEXT: 'text'
  LINKS: 'links'
  PICTURES: 'pictures'
}

export interface HtmlCheckerErrors {
  TOO_LARGE: 'too-large'
  NOT_HTML: 'not-html'
  WHOLE: 'whole'
  UNREADABLE: 'unreadable'
}

export interface HtmlCheckerExampleIds {
  MISTAKES: 'mistakes'
  LONG: 'long'
  CLEAN: 'clean'
}

export interface HtmlCheckerExample {
  id: HtmlCheckerExampleId
  label: () => string
  html: () => string
}

export interface HtmlCheckerErrorText {
  title: () => string
  line: () => string
}

export interface HtmlCheckerCheck {
  error: HtmlCheckerError | null
  report: HtmlEmailReport | null
}

export interface HtmlCheckerState extends HtmlCheckerCheck {
  text: string
  field: RefObject<HTMLTextAreaElement | null>
  onText: (text: string) => void
  onFiles: (files: File[]) => void
  onExample: (id: string) => void
  onClear: () => void
  onShow: HtmlCheckerShow
}

export interface HtmlCheckerStateProps {
  state: HtmlCheckerState
}

export interface HtmlCheckerReportProps {
  report: HtmlEmailReport
}

export interface HtmlCheckerPlacesProps {
  places: HtmlEmailPlace[]
  onShow: HtmlCheckerShow
}

export interface HtmlCheckerAppsProps {
  uses: HtmlEmailFeatureUse[]
  onShow: HtmlCheckerShow
}

export interface HtmlCheckerSupportProps {
  support: EmailSupport
}

export interface HtmlCheckerTestedProps {
  id: string
  day: string
}

export interface HtmlCheckerLinkRow extends HtmlEmailLink {
  places: HtmlEmailPlace[]
}

export interface HtmlCheckerPictureRow extends HtmlEmailPicture {
  places: HtmlEmailPlace[]
  ground: boolean
}

export interface HtmlCheckerListProps {
  report: HtmlEmailReport
  onShow: HtmlCheckerShow
}

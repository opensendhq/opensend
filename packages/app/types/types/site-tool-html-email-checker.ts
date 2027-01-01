import type { HtmlEmailPlace } from '@/types/interfaces/html-email'
import type {
  HtmlCheckerErrors,
  HtmlCheckerExampleIds,
  HtmlCheckerViews,
} from '@/types/interfaces/site-tool-html-email-checker'

export type HtmlCheckerView = HtmlCheckerViews[keyof HtmlCheckerViews]

export type HtmlCheckerError = HtmlCheckerErrors[keyof HtmlCheckerErrors]

export type HtmlCheckerExampleId = HtmlCheckerExampleIds[keyof HtmlCheckerExampleIds]

export type HtmlCheckerShow = (place: HtmlEmailPlace) => void

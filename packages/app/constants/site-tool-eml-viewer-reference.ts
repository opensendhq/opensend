import type { SiteToolReferenceSource } from '@/types/interfaces/site-tool-reference'
import { EML_RESULT_TEXTS } from '@/constants/eml-result-texts'
import { m } from '@repo/messages/paraglide/messages'

export const EML_VIEWER_RESULTS_URL: string = 'https://www.rfc-editor.org/rfc/rfc8601.html'

export const EML_VIEWER_SAMPLE_DOMAIN: string = 'example.com'

export const EML_VIEWER_GMAIL_URL: string = 'https://support.google.com/mail/answer/9261412?hl=en'

export const EML_VIEWER_OUTLOOK_URL: string =
  'https://support.microsoft.com/en-us/outlook/mail/save-an-outlook-message-as-a-eml-file-a-pdf-file-or-as-a-draft'

export const EML_VIEWER_APPLE_URL: string =
  'https://support.apple.com/guide/mail/mlhlp1044/16.0/mac/15.0'

export const emlViewerSaveSources = (): SiteToolReferenceSource[] => [
  { to: EML_VIEWER_GMAIL_URL, label: m['site.tools.emlViewer.saveSourceGmail']() },
  { to: EML_VIEWER_OUTLOOK_URL, label: m['site.tools.emlViewer.saveSourceOutlook']() },
  { to: EML_VIEWER_APPLE_URL, label: m['site.tools.emlViewer.saveSourceApple']() },
]

export const emlViewerSaveHead = (): string[] => [
  m['site.tools.emlViewer.saveApp'](),
  m['site.tools.emlViewer.saveSteps'](),
]

export const emlViewerSaveRows = (): string[][] => [
  [m['site.tools.emlViewer.saveGmail'](), m['site.tools.emlViewer.saveGmailSteps']()],
  [m['site.tools.emlViewer.saveSource'](), m['site.tools.emlViewer.saveSourceSteps']()],
  [m['site.tools.emlViewer.saveOutlook'](), m['site.tools.emlViewer.saveOutlookSteps']()],
  [m['site.tools.emlViewer.saveOutlookWeb'](), m['site.tools.emlViewer.saveOutlookWebSteps']()],
  [m['site.tools.emlViewer.saveApple'](), m['site.tools.emlViewer.saveAppleSteps']()],
]

export const emlViewerResultsHead = (): string[] => [
  m['site.tools.emlViewer.resultsWord'](),
  m['site.tools.emlViewer.resultsMeaning'](),
]

export const emlViewerResultsRows = (): string[][] =>
  [...EML_RESULT_TEXTS].map(([word, text]) => [word, text(EML_VIEWER_SAMPLE_DOMAIN)])

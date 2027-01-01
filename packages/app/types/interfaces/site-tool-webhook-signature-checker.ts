import type {
  WebhookAnswer,
  WebhookFinding,
  WebhookFormat,
  WebhookTest,
  WebhookTexts,
} from '@/types/interfaces/webhook-signature'
import type {
  SiteToolWebhookExampleId,
  WebhookFormatChoice,
} from '@/types/types/site-tool-webhook-signature-checker'

export interface WebhookFormatAutos {
  AUTO: 'auto'
}

export interface SiteToolWebhookExampleIds {
  RIGHT: 'right'
  PARSED: 'parsed'
  KEY: 'key'
}

export interface SiteToolWebhookExample {
  id: SiteToolWebhookExampleId
  label: () => string
  format: WebhookFormat
  event: object
  indent: number
  wrongKey: boolean
}

export interface WebhookRawBody {
  guides: string[]
  code: string
}

export interface SiteToolWebhookState {
  texts: WebhookTexts
  asked: WebhookFormatChoice
  answer: WebhookAnswer
  test: WebhookTest | null
  address: string
  begun: boolean
  setText: (field: keyof WebhookTexts, text: string) => void
  setAddress: (address: string) => void
  choose: (format: WebhookFormatChoice) => void
  pickExample: (id: string) => void
  signAgain: () => void
  clear: () => void
}

export interface WebhookCheckerPartProps {
  state: SiteToolWebhookState
}

export interface WebhookCheckerFieldProps {
  state: SiteToolWebhookState
  field: keyof WebhookTexts
  label: string
  hint?: string
  placeholder: string
  rows: number
}

export interface WebhookCheckerFindingsProps {
  title: string
  items: WebhookFinding[]
}

export interface WebhookCheckerTestProps extends WebhookCheckerPartProps {
  test: WebhookTest
}

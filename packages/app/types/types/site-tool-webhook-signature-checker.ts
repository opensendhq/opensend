import type {
  SiteToolWebhookExampleIds,
  WebhookFormatAutos,
} from '@/types/interfaces/site-tool-webhook-signature-checker'
import type { WebhookFormatId } from '@/types/types/webhook-signature'

export type WebhookFormatAuto = WebhookFormatAutos[keyof WebhookFormatAutos]

export type WebhookFormatChoice = WebhookFormatId | WebhookFormatAuto

export type SiteToolWebhookExampleId = SiteToolWebhookExampleIds[keyof SiteToolWebhookExampleIds]

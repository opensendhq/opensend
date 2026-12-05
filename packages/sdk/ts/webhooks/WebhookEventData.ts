import type { WebhookEvent } from '@/ts/webhooks/WebhookEvent'
import type { WebhookEventPayload } from '@/ts/webhooks/WebhookEventPayload'

export type WebhookEventData<Event extends WebhookEvent> = Extract<WebhookEventPayload, { type: Event }>['data']
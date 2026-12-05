import type { WebhookEvents } from '@/data/constants/Webhooks'

export type WebhookEvent = WebhookEvents[keyof WebhookEvents]
import type { WEBHOOK_CHANGE_TYPES } from '@/data/constants/Webhooks'

export type WebhookChangeType = (typeof WEBHOOK_CHANGE_TYPES)[keyof typeof WEBHOOK_CHANGE_TYPES]
import type { WEBHOOK_RETRY_POLICIES } from '@/data/constants/Webhooks'

export type WebhookRetryPolicy = (typeof WEBHOOK_RETRY_POLICIES)[keyof typeof WEBHOOK_RETRY_POLICIES]
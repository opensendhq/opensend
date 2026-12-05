import type { WEBHOOK_DELIVERY_STATUSES } from '@/data/constants/Webhooks'

export type WebhookDeliveryStatus = (typeof WEBHOOK_DELIVERY_STATUSES)[keyof typeof WEBHOOK_DELIVERY_STATUSES]
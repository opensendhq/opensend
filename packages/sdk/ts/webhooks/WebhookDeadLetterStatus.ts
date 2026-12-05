import type { WEBHOOK_DEAD_LETTER_STATUSES } from '@/data/constants/Webhooks'

export type WebhookDeadLetterStatus = (typeof WEBHOOK_DEAD_LETTER_STATUSES)[keyof typeof WEBHOOK_DEAD_LETTER_STATUSES]
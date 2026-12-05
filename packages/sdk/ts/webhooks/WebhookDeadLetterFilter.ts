import type { WEBHOOK_DEAD_LETTER_FILTERS } from '@/data/constants/Webhooks'

export type WebhookDeadLetterFilter = (typeof WEBHOOK_DEAD_LETTER_FILTERS)[keyof typeof WEBHOOK_DEAD_LETTER_FILTERS]
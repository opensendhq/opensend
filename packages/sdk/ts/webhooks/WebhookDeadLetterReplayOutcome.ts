import type { WEBHOOK_DEAD_LETTER_REPLAY_OUTCOMES } from '@/data/constants/Webhooks'

export type WebhookDeadLetterReplayOutcome = (typeof WEBHOOK_DEAD_LETTER_REPLAY_OUTCOMES)[keyof typeof WEBHOOK_DEAD_LETTER_REPLAY_OUTCOMES]
import type { WEBHOOK_REPLAY_ERROR_CODES } from '@/data/constants/Webhooks'

export type WebhookReplayErrorCode = (typeof WEBHOOK_REPLAY_ERROR_CODES)[keyof typeof WEBHOOK_REPLAY_ERROR_CODES]
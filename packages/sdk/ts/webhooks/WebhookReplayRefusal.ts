import type { WebhookReplayErrorCode } from '@/ts/webhooks/WebhookReplayErrorCode'

export type WebhookReplayRefusal = {
    code: WebhookReplayErrorCode | (string & {})
    message: string
}
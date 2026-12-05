import type { RawMessageSource } from '@/ts/threads/RawMessageSource'

export type WebhookMessageRaw = {
    url: string
    size: number
    source: RawMessageSource
    expiresAt: string
}
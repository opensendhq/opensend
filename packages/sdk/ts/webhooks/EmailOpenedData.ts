import type { HitKind } from '@/ts/common/HitKind'

export type EmailOpenedData = {
    emailId: string | null
    trackedMessageId: string
    threadId: string | null
    messageId: string | null
    subject: string | null
    from: string
    tags: Record<string, string>
    recipient: string | null
    attributed: boolean
    first: boolean
    client: string | null
    device: string | null
    os: string | null
    userAgent: string | null
    ip: string | null
    network: string | null
    country: string | null
    region: string | null
    city: string | null
    timezone: string | null
    via: HitKind
    openCount: number
    openedAt: string
}
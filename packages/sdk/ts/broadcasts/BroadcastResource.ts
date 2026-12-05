import type { ApiKeyMode } from '@/ts/common/ApiKeyMode'
import type { BroadcastContent } from '@/ts/broadcasts/BroadcastContent'
import type { BroadcastCounts } from '@/ts/broadcasts/BroadcastCounts'
import type { BroadcastStatus } from '@/ts/broadcasts/BroadcastStatus'
import type { EmailSource } from '@/ts/emails/EmailSource'

export type BroadcastResource = {
    object: 'broadcast'
    id: string
    status: BroadcastStatus
    mode: ApiKeyMode
    source: EmailSource | (string & {})
    audienceIds: Array<string>
    from: string
    subject: string
    counts: BroadcastCounts
    lastError: string | null
    scheduledAt: string | null
    startedAt: string | null
    completedAt: string | null
    cancelledAt: string | null
    createdAt: string
    updatedAt: string
    content?: BroadcastContent
}
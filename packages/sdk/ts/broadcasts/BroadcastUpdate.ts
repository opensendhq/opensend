import type { BroadcastAbTest } from '@/ts/broadcasts/BroadcastAbTest'
import type { BroadcastTemplateInput } from '@/ts/broadcasts/BroadcastTemplateInput'
import type { BroadcastUtm } from '@/ts/broadcasts/BroadcastUtm'
import type { RecipientInput } from '@/ts/common/RecipientInput'
import type { TrackingRequest } from '@/ts/common/TrackingRequest'

export type BroadcastUpdate = {
    audienceIds?: Array<string>
    excludeAudienceIds?: Array<string>
    segmentId?: string | null
    from?: RecipientInput
    replyTo?: RecipientInput | null
    subject?: string
    html?: string | null
    text?: string | null
    template?: BroadcastTemplateInput | null
    tracking?: TrackingRequest
    tags?: Record<string, string>
    utm?: BroadcastUtm | null
    abTest?: BroadcastAbTest | null
    scheduledAt?: Date | string
}
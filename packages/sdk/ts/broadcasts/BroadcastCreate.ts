import type { BroadcastAbTest } from '@/ts/broadcasts/BroadcastAbTest'
import type { BroadcastTemplateInput } from '@/ts/broadcasts/BroadcastTemplateInput'
import type { BroadcastUtm } from '@/ts/broadcasts/BroadcastUtm'
import type { RecipientInput } from '@/ts/common/RecipientInput'
import type { TrackingRequest } from '@/ts/common/TrackingRequest'

export type BroadcastCreate = {
    audienceIds: Array<string>
    excludeAudienceIds?: Array<string>
    segmentId?: string
    from: RecipientInput
    replyTo?: RecipientInput
    subject?: string
    html?: string
    text?: string
    template?: BroadcastTemplateInput
    tracking?: TrackingRequest
    tags?: Record<string, string>
    utm?: BroadcastUtm
    abTest?: BroadcastAbTest
    scheduledAt?: Date | string
}
import type { BroadcastAbState } from '@/ts/broadcasts/BroadcastAbState'
import type { BroadcastTemplateInput } from '@/ts/broadcasts/BroadcastTemplateInput'
import type { BroadcastUtm } from '@/ts/broadcasts/BroadcastUtm'
import type { TrackingRequest } from '@/ts/common/TrackingRequest'

export type BroadcastContent = {
    subject: string
    html: string | null
    text: string | null
    template: BroadcastTemplateInput | null
    replyTo: string | null
    tracking: TrackingRequest | null
    tags: Record<string, string>
    excludeAudienceIds: Array<string>
    segmentId: string | null
    utm: BroadcastUtm | null
    abTest: BroadcastAbState | null
    resendOf: string | null
}
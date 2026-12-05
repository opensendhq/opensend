import type { HitKind } from '@/ts/common/HitKind'

export type TrackingOpenResource = {
    object: 'open'
    id: string
    trackedMessageId: string
    recipient: string | null
    kind: HitKind
    counted: boolean
    userAgent: string | null
    client: string | null
    device: string | null
    os: string | null
    country: string | null
    region: string | null
    city: string | null
    createdAt: string
}
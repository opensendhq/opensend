import type { AudienceGrowthBucket } from '@/ts/audiences/AudienceGrowthBucket'

export type AudienceGrowthSeries = {
    id: string
    name: string
    builtin: boolean
    total: number
    subscribed: number
    before: number
    added: number
    unsubscribed: number
    buckets: Array<AudienceGrowthBucket>
}
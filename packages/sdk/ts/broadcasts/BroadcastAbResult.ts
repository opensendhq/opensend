import type { BroadcastAbMetric } from '@/ts/broadcasts/BroadcastAbMetric'
import type { BroadcastAbVariantResult } from '@/ts/broadcasts/BroadcastAbVariantResult'

export type BroadcastAbResult = {
    metric: BroadcastAbMetric
    winner: string | null
    variants: Array<BroadcastAbVariantResult>
}
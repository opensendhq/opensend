import type { BroadcastAbMetric } from '@/ts/broadcasts/BroadcastAbMetric'
import type { BroadcastAbPhase } from '@/ts/broadcasts/BroadcastAbPhase'
import type { BroadcastAbVariant } from '@/ts/broadcasts/BroadcastAbVariant'

export type BroadcastAbState = {
    variants: Array<BroadcastAbVariant>
    testPercent: number
    metric: BroadcastAbMetric
    waitMinutes: number
    phase: BroadcastAbPhase | null
    winner: string | null
    decidesAt: string | null
    decidedAt: string | null
}
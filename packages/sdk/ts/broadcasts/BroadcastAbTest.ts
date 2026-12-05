import type { BroadcastAbMetric } from '@/ts/broadcasts/BroadcastAbMetric'
import type { BroadcastAbVariant } from '@/ts/broadcasts/BroadcastAbVariant'

export type BroadcastAbTest = {
    variants: Array<BroadcastAbVariant>
    testPercent?: number
    metric?: BroadcastAbMetric
    waitMinutes?: number
}
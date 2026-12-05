import type { BroadcastStatsTotals } from '@/ts/broadcasts/BroadcastStatsResource'

export type BroadcastAnalyticsTotals = BroadcastStatsTotals & {
    broadcasts: number
}
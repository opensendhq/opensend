import type { BroadcastStatsTotals } from '@/ts/broadcasts/BroadcastStatsResource'
import type { BroadcastStatus } from '@/ts/broadcasts/BroadcastStatus'

export type BroadcastAnalyticsRow = BroadcastStatsTotals & {
    id: string
    subject: string
    status: BroadcastStatus
    sentAt: string
}
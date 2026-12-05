import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type RuleStatsResource = {
    object: 'rule_stats'
    since: string
    until: string
    grain: TrackingGrain
    ruleIds: Array<string>
    totals: { matched: number, failed: number, senders: number }
    buckets: Array<{ bucket: string, matched: number, failed: number }>
    rules: Array<{ id: string, count: number }>
    actions: Array<{ id: string, count: number }>
    failures: Array<{ id: string, count: number }>
    senders: Array<{ id: string, count: number }>
    scanned: number
}
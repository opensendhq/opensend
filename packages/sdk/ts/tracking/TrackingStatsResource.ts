import type { TrackingDownloads } from '@/ts/tracking/TrackingDownloads'

export type TrackingStatsResource = {
    object: 'tracking_stats'
    tracked: number
    opened: number
    clicked: number
    trackedForOpens: number
    trackedForClicks: number
    openRate: number
    clickRate: number
    totalOpens: number
    totalClicks: number
    machineOpens: number
    medianTimeToOpenSeconds: number | null
    byDay: Array<{ day: string, sent: number, opened: number, clicked: number }>
    topLinks: Array<{ url: string, label: string | null, clickCount: number }>
    clients: Array<{ client: string, count: number }>
    countries: Array<{ country: string, count: number }>
    downloads: TrackingDownloads
}
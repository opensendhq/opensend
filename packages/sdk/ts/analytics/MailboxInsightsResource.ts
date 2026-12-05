import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type MailboxInsightsResource = {
    object: 'mailbox_insights'
    from: string
    to: string
    grain: TrackingGrain
    offsetMinutes: number
    scanned: number
    days: Array<{ day: string, count: number }>
    hours: Array<{ hour: number, count: number }>
    addresses: Array<{ address: string, count: number }>
    senders: Array<{ email: string, name: string | null, count: number, lastAt: string }>
    senderCount: number
    waiting: Array<{ band: number, count: number }>
    unattributed: number
    folders: Array<{ label: string, count: number, unread?: number }>
    series: Array<{ kind: string, key: string, day: string, count: number }>
}
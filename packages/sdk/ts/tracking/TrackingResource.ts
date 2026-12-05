import type { TrackingSummary } from '@/ts/tracking/TrackingSummary'

export type TrackingResource = TrackingSummary & {
    object: 'tracking'
}
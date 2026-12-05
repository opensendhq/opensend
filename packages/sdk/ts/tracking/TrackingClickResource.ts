import type { TrackingOpenResource } from '@/ts/tracking/TrackingOpenResource'

export type TrackingClickResource = Omit<TrackingOpenResource, 'object'> & {
    object: 'click'
    linkId: string
    url: string
}
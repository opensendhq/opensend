import type { ListOptions } from '@/ts/core/ListOptions'
import type { TrackingGrain } from '@/ts/tracking/TrackingGrain'

export type TrackingListOptions = ListOptions & {
    opened?: boolean
    clicked?: boolean
    days?: number
    minutes?: number
    since?: Date | string
    until?: Date | string
    grain?: TrackingGrain
    offsetMinutes?: number
    address?: string
}
import type { ListOptions } from '@/ts/core/ListOptions'

export type TrackingHitOptions = ListOptions & {
    includeMachine?: boolean
    address?: string
}
import type { DomainTrackingState } from '@/ts/domains/DomainTrackingState'

export type DomainTracking = {
    host: string | null
    status: DomainTrackingState
    active: boolean
    target: string
    record: {
        type: 'CNAME'
        name: string
        value: string
    } | null
    checkedAt: string | null
    verifiedAt: string | null
    error: string | null
}
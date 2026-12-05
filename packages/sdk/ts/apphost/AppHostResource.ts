import type { AppHostSender } from '@/ts/apphost/AppHostSender'
import type { AppHostStatus } from '@/ts/apphost/AppHostStatus'

export type AppHostResource = {
    object: 'app_host'
    id: string | null
    host: string | null
    domainId: string | null
    domain: string | null
    status: AppHostStatus
    active: boolean
    paused: boolean
    target: string | null
    record: {
        type: 'CNAME'
        name: string
        value: string
    } | null
    ownershipRecord: {
        type: 'TXT'
        name: string
        value: string
    } | null
    ownershipVerified: boolean
    error: string | null
    checkedAt: string | null
    verifiedAt: string | null
    available: boolean
    paidPlan: boolean
    whiteLabel: boolean
    domains: Array<string>
    suggested: string | null
    sender: AppHostSender | null
}
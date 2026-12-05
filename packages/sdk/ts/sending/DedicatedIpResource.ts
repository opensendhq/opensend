import type { DedicatedIpStatus } from '@/ts/sending/DedicatedIpStatus'
import type { SendingPoolStatus } from '@/ts/sending/SendingPoolStatus'

export type DedicatedIpResource = {
    object: 'dedicated_ip'
    ip: string
    status: DedicatedIpStatus
    pool: string | null
    poolStatus: SendingPoolStatus | null
    warmupPercent: number
    assignedAt: string | null
    readyAt: string | null
    checkedAt: string | null
}
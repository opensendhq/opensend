import type { DnsLeftRecord } from '@/ts/dns/DnsLeftRecord'

export type DnsDetachResult = {
    domains: number
    detached: number
    removed: number
    rewritten: number
    pending: number
    left: Array<DnsLeftRecord>
}
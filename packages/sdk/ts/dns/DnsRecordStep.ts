import type { DnsStepRecord } from '@/ts/dns/DnsStepRecord'

export type DnsRecordStep = {
    purpose: string
    ok: boolean
    detail: string
    visibility: string
    records: Array<DnsStepRecord>
}
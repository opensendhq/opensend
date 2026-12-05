import type { DnsLeftRecord } from '@/ts/dns/DnsLeftRecord'
import type { DnsProbeRecord } from '@/ts/dns/DnsProbeRecord'
import type { DnsProvisionState } from '@/ts/dns/DnsProvisionState'
import type { DnsRecordConflict } from '@/ts/dns/DnsRecordConflict'
import type { DnsRecordFailure } from '@/ts/dns/DnsRecordFailure'
import type { DnsRecordStep } from '@/ts/dns/DnsRecordStep'
import type { DnsRetiredRecord } from '@/ts/dns/DnsRetiredRecord'
import type { DnsWrittenRecord } from '@/ts/dns/DnsWrittenRecord'

export type DnsProvisionResult = {
    outcome: string
    state: DnsProvisionState
    connectionId: string | null
    zoneId: string | null
    proven: boolean
    ownership: string
    written: Array<DnsWrittenRecord>
    adopted: number
    conflicts: Array<DnsRecordConflict>
    failures: Array<DnsRecordFailure>
    steps: Array<DnsRecordStep>
    retired: Array<DnsRetiredRecord>
    leftovers: Array<DnsLeftRecord>
    probe: DnsProbeRecord | null
    error: string | null
}
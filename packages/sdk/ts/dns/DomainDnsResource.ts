import type { DnsConnectionRef } from '@/ts/dns/DnsConnectionRef'
import type { DnsLeftRecord } from '@/ts/dns/DnsLeftRecord'
import type { DnsProbeRecord } from '@/ts/dns/DnsProbeRecord'
import type { DnsProvisionState } from '@/ts/dns/DnsProvisionState'
import type { DnsRecordStep } from '@/ts/dns/DnsRecordStep'
import type { DnsZoneResolution } from '@/ts/dns/DnsZoneResolution'

export type DomainDnsResource = {
    object: 'domain_dns'
    domainId: string
    domain: string
    managing: boolean
    connectionId: string | null
    connection: DnsConnectionRef | null
    zoneId: string | null
    zoneName: string | null
    zoneHolder: string | null
    state: DnsProvisionState
    steps: Array<DnsRecordStep>
    leftovers: Array<DnsLeftRecord>
    probe: DnsProbeRecord | null
    error: string | null
    syncedAt: string | null
    zone: DnsZoneResolution
}
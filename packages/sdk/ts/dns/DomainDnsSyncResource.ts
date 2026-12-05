import type { DnsProvisionResult } from '@/ts/dns/DnsProvisionResult'
import type { DnsSyncOutcome } from '@/ts/dns/DnsSyncOutcome'
import type { DnsZoneResolution } from '@/ts/dns/DnsZoneResolution'
import type { DomainDnsResource } from '@/ts/dns/DomainDnsResource'

export type DomainDnsSyncResource = {
    object: 'domain_dns_sync'
    outcome: DnsSyncOutcome
    message: string | null
    attached: boolean
    provision: DnsProvisionResult | null
    dns: DomainDnsResource | null
    zone: DnsZoneResolution
}
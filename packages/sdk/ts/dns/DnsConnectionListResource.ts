import type { DnsConnectionResource } from '@/ts/dns/DnsConnectionResource'

export type DnsConnectionListResource = {
    object: 'list'
    configured: boolean
    data: Array<DnsConnectionResource>
}
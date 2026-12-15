import type { DnsConnectionResource } from '@/ts/dns/DnsConnectionResource'

export type DnsConnectionClaimResource = DnsConnectionResource & {
    relinked: boolean
}
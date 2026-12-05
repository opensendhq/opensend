import type { DnsConnectionResource } from '@/ts/dns/DnsConnectionResource'

export type DnsConnectionDetailResource = DnsConnectionResource & {
    busy: Array<string>
    keepsMail: Array<string>
}
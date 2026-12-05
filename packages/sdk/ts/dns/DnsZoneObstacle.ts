import type { DnsAccount } from '@/ts/dns/DnsAccount'
import type { DnsConnectionStatus } from '@/ts/dns/DnsConnectionStatus'

export type DnsZoneObstacle = {
    connectionId: string
    subject: string
    status: DnsConnectionStatus
    accounts: Array<DnsAccount>
    obstacle: string
    detail: string
}
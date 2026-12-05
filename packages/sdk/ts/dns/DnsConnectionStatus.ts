import type { DnsConnectionStatuses } from '@/data/constants/Dns'

export type DnsConnectionStatus = DnsConnectionStatuses[keyof DnsConnectionStatuses]
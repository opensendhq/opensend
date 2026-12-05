import type { DnsProvisionStates } from '@/data/constants/Dns'

export type DnsProvisionState = DnsProvisionStates[keyof DnsProvisionStates]
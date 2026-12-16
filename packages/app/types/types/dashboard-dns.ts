import type { DashboardOutputs } from '@repo/api/types/types/dashboard-trpc'
import type { DashboardDomainTabs } from '@/types/interfaces/dashboard-dns'

export type DashboardApiDnsConnections = DashboardOutputs['domains']['connections']

export type DashboardApiDnsConnection = DashboardApiDnsConnections['data'][number]

export type DashboardApiDomainDns = DashboardOutputs['domains']['dns']

export type DashboardApiDomainPublish = DashboardOutputs['domains']['publish']

export type DashboardApiDnsConflict = DashboardApiDomainPublish['conflicts'][number]

export type DashboardApiDnsCandidate = DashboardApiDomainDns['candidates'][number]

export type DashboardDomainTab = DashboardDomainTabs[keyof DashboardDomainTabs]

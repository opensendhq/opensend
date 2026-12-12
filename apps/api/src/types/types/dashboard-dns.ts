import type {
  DashboardDnsConnectionStatuses,
  DashboardDnsPublishOutcomes,
  DashboardDnsStates,
  DashboardDnsZoneKinds,
} from '#api/types/interfaces/dashboard-dns'

export type DashboardDnsPublishOutcome = DashboardDnsPublishOutcomes[keyof DashboardDnsPublishOutcomes]

export type DashboardDnsZoneKind = DashboardDnsZoneKinds[keyof DashboardDnsZoneKinds]

export type DashboardDnsConnectionStatus =
  DashboardDnsConnectionStatuses[keyof DashboardDnsConnectionStatuses]

export type DashboardDnsState = DashboardDnsStates[keyof DashboardDnsStates]

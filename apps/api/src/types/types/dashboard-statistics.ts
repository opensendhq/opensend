import type {
  DashboardRecipientOutcomes,
  DashboardStatisticsKinds,
} from '#api/types/interfaces/dashboard-statistics'

export type DashboardStatisticsKind = DashboardStatisticsKinds[keyof DashboardStatisticsKinds]

export type DashboardRecipientOutcome = DashboardRecipientOutcomes[keyof DashboardRecipientOutcomes]

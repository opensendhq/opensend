import type {
  DashboardActivityKinds,
  DashboardActivityOutcomes,
  DashboardActivityWays,
} from '#api/types/interfaces/dashboard-activity'

export type DashboardActivityKind = DashboardActivityKinds[keyof DashboardActivityKinds]

export type DashboardActivityWay = DashboardActivityWays[keyof DashboardActivityWays]

export type DashboardActivityOutcome = DashboardActivityOutcomes[keyof DashboardActivityOutcomes]

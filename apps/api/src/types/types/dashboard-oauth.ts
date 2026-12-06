import type {
  DashboardOauthErrorCodes,
  DashboardOauthParams,
} from '#api/types/interfaces/dashboard-oauth'

export type DashboardOauthErrorCode = DashboardOauthErrorCodes[keyof DashboardOauthErrorCodes]

export type DashboardOauthParam = DashboardOauthParams[keyof DashboardOauthParams]

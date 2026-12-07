import type {
  DashboardTwoFactorChecks,
  DashboardTwoFactorFields,
  DashboardTwoFactorStates,
} from '#api/types/interfaces/dashboard-two-factor'

export type DashboardTwoFactorState = DashboardTwoFactorStates[keyof DashboardTwoFactorStates]

export type DashboardTwoFactorField = DashboardTwoFactorFields[keyof DashboardTwoFactorFields]

export type DashboardTwoFactorCheck = DashboardTwoFactorChecks[keyof DashboardTwoFactorChecks]

import type {
  DashboardTwoFactorCodeModes,
  DashboardTwoFactorSetupSteps,
} from '@/types/interfaces/dashboard-two-factor'

export type DashboardTwoFactorSetupStep =
  DashboardTwoFactorSetupSteps[keyof DashboardTwoFactorSetupSteps]

export type DashboardTwoFactorCodeMode =
  DashboardTwoFactorCodeModes[keyof DashboardTwoFactorCodeModes]

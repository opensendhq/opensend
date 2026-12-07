import type {
  DashboardSetupFields,
  DashboardSetupSteps,
} from '@/types/interfaces/dashboard-setup'

export type DashboardSetupField = DashboardSetupFields[keyof DashboardSetupFields]

export type DashboardSetupStep = DashboardSetupSteps[keyof DashboardSetupSteps]

export type DashboardSetupValues = Record<DashboardSetupField, string>

export type DashboardSetupProblems = Partial<Record<DashboardSetupField, string>>

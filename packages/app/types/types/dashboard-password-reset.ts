import type { DashboardPasswordResetStages } from '@/types/interfaces/dashboard-password-reset'

export type DashboardPasswordResetStage =
  DashboardPasswordResetStages[keyof DashboardPasswordResetStages]

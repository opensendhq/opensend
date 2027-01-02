import type {
  DashboardCeilingModes,
  DashboardPlanCard,
} from '@/types/interfaces/dashboard-billing'

export type DashboardCeilingMode = DashboardCeilingModes[keyof DashboardCeilingModes]

export type DashboardPlanCardDeed = Pick<DashboardPlanCard, 'action' | 'choice'>

import type { DashboardAutomationStarterIds } from '@/types/interfaces/dashboard-automations'
import type { DashboardInputs } from '@repo/api/types/types/dashboard-trpc'

export type DashboardAutomationStarterId =
  DashboardAutomationStarterIds[keyof DashboardAutomationStarterIds]

export type DashboardAutomationDraft = Pick<
  DashboardInputs['automations']['create'],
  'trigger' | 'steps' | 'settings'
>

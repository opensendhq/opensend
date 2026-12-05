import type {
  DashboardStarterBlanks,
  DashboardStarterKey,
} from '@/types/interfaces/dashboard-starters'
import type { DashboardOutputs } from '@repo/api/types/types/dashboard-trpc'

export type DashboardApiStarter = DashboardOutputs['templates']['starters']['data'][number]

export type DashboardStarterBlank = DashboardStarterBlanks[keyof DashboardStarterBlanks]

export type DashboardStarterWant = (key: DashboardStarterKey, first: boolean) => () => void

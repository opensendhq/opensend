import type {
  DashboardThreadActs,
  DashboardThreadMenus,
  DashboardThreadNeeds,
} from '@/types/interfaces/dashboard-threads'
import type { DashboardThreadStatuses } from '@repo/api/types/interfaces/dashboard-inboxes'
import type {
  DashboardApiThreadChange,
  DashboardApiThreadSummary,
} from '@/types/types/dashboard-api'

export type DashboardThreadAct = DashboardThreadActs[keyof DashboardThreadActs]

export type DashboardThreadMenu = DashboardThreadMenus[keyof DashboardThreadMenus]

export type DashboardThreadStatus = DashboardThreadStatuses[keyof DashboardThreadStatuses]

export type DashboardThreadNeed = DashboardThreadNeeds[keyof DashboardThreadNeeds]

export type DashboardThreadEdit = Omit<DashboardApiThreadChange, 'id'>

export type DashboardThreadState = Pick<
  DashboardApiThreadSummary,
  'id' | 'subject' | 'folder' | 'read' | 'labels' | 'assignee'
>

export type DashboardThreadKeys = Record<string, (() => boolean | void) | undefined>

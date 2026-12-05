import type {
  DashboardDesignActions,
  DashboardDesignImageStates,
  DashboardDesignTabs,
} from '@/types/interfaces/dashboard-design'
import type { DashboardDesignBlock } from '@repo/api/types/interfaces/dashboard-design'

export type DashboardDesignPath = number[]

export type DashboardDesignAction = DashboardDesignActions[keyof DashboardDesignActions]

export type DashboardDesignChange = (block: DashboardDesignBlock) => DashboardDesignBlock

export type DashboardDesignTab = DashboardDesignTabs[keyof DashboardDesignTabs]

export type DashboardDesignImageState =
  DashboardDesignImageStates[keyof DashboardDesignImageStates]

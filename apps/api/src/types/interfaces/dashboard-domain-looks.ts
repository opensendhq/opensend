import type { DashboardDomainRow } from '#api/types/interfaces/dashboard'

export interface DashboardDomainLooks {
  at: Map<string, number>
  doubted: Set<string>
}

export interface DashboardDomainLooksKept extends DashboardDomainLooks {
  from: number
  running: Promise<void> | null
}

export interface DashboardDomainLooksAsk {
  now: () => number
  from: number
  isOurs: (row: DashboardDomainRow) => boolean
  isWaiting?: (row: DashboardDomainRow) => boolean
}

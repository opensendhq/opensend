import type { DashboardDomainRow } from '#api/types/interfaces/dashboard'

export interface DashboardDomainLooks {
  at: Map<string, number>
  doubted: Set<string>
}

export interface DashboardDomainLooksAsk {
  now: () => number
  from: number
  isOurs: (row: DashboardDomainRow) => boolean
  isWaiting?: (row: DashboardDomainRow) => boolean
}

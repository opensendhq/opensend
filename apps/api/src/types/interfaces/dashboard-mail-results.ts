import type { DashboardPlatformVerdicts } from '#api/types/interfaces/dashboard-platform'

export interface DashboardMailArrival {
  from: string
  to: string
  size: number
  spam: boolean
  verdicts: DashboardPlatformVerdicts | null
}

export interface DashboardMailResultMethods {
  SPF: 'spf'
  DKIM: 'dkim'
  DMARC: 'dmarc'
  ARC: 'arc'
}

export interface DashboardMailResult {
  method: string
  result: string
  told: string
}

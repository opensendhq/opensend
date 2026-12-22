export interface DashboardCliSessionIds {
  DOMAINS: 'domains'
  BOUNCED: 'bounced'
  DRY_RUN: 'dry-run'
  TABLE: 'table'
  JSON: 'json'
  MISSING: 'missing'
  LOGS: 'logs'
  PROFILES: 'profiles'
  SWITCH: 'switch'
}

export interface DashboardCliSession {
  id: string
  typed: string
  columns: number
  exit?: true
}

export interface DashboardCliPrint {
  typed: string
  printed: string
  exit: number
}

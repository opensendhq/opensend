import type { DashboardHostReads, DashboardServerSending } from '#api/types/types/dashboard-host'
import type { DashboardImageFetch } from '#api/types/types/dashboard-images'

export interface DashboardServerSendings {
  PLATFORM: 'platform'
  ENGINE: 'engine'
  OPENEMAIL: 'openemail'
}

export interface DashboardHostObjects {
  SERVER_SENDING: 'server_sending'
}

export interface DashboardHost {
  setupCode: string | null
  engine: boolean
  running: DashboardServerSending | null
  platformUrl: string | null
  openEmailUrl?: string | null
  smtp?: DashboardSmtpHost | null
  reach?: DashboardImageFetch | null
  reads?: DashboardHostReads | null
}

export interface DashboardSmtpHost {
  host: string
  port: number | null
  plainHost: string | null
  plainPort: number | null
}

export interface DashboardInstanceSending {
  way: DashboardServerSending | null
  key: string | null
}

export interface DashboardServerSendingInput {
  sending?: DashboardServerSending
  platformKey?: string
  openEmailKey?: string
}

export interface DashboardServerSendingKept {
  sending: DashboardServerSending
  platformKey?: string
  openEmailKey?: string
}

export interface DashboardServerSendingProblems {
  noEngine: string
  noKey: string
  noOpenEmailKey: string
  noVault: string
  keyRefused: string
  domains: (count: number) => string
}

export interface DashboardSetupState {
  needed: boolean
}

export interface DashboardResetAsk {
  email: string
}

export interface DashboardResetInput {
  token: string
  password: string
}

export interface DashboardSetupInput {
  code: string
  company: string
  email: string
  password: string
  name?: string
}

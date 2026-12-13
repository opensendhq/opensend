import type {
  DashboardPorts,
  DashboardRow,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardTwoFactorCheck,
  DashboardTwoFactorState,
} from '#api/types/types/dashboard-two-factor'

export interface DashboardTwoFactorStates {
  SIGNED_OUT: 'signed_out'
  PENDING: 'pending'
  LAPSED: 'lapsed'
  SIGNED_IN: 'signed_in'
}

export interface DashboardTwoFactorFields {
  ENABLED: 'twoFactorEnabled'
  VERIFIED_AT: 'twoFactorVerifiedAt'
}

export interface DashboardTwoFactorRow extends DashboardRow {
  secret: string
  startedAt: number
  confirmedAt: number | null
  backupCodes: string[]
  programs: boolean
}

export interface DashboardTwoFactorDeps {
  store: DashboardStore
  ports: DashboardPorts
  secret: string
}

export interface DashboardTwoFactorPerson {
  id: string
  email: string
}

export interface DashboardTwoFactorSetup {
  secret: string
  uri: string
}

export interface DashboardTwoFactorCodes {
  backupCodes: string[]
}

export interface DashboardTwoFactorFoundUser {
  id: string
  email: string
}

export interface DashboardTwoFactorFoundSession {
  token: string
  createdAt: Date
}

export interface DashboardTwoFactorFound {
  user: DashboardTwoFactorFoundUser
  session: DashboardTwoFactorFoundSession
}

export interface DashboardTwoFactorSlot {
  admitted: boolean
  count: number
  today: number
}

export interface DashboardTwoFactorChecks {
  PASSED: 'passed'
  WRONG: 'wrong'
  BLOCKED: 'blocked'
}

export interface DashboardTwoFactorAttempt {
  check: DashboardTwoFactorCheck
  left: number
}

export interface DashboardTwoFactorPass {
  backup: boolean
  left: number
}

export interface DashboardTwoFactorPassed {
  backupCodes: number
}

export interface DashboardTwoFactorStatus {
  state: DashboardTwoFactorState
  email: string
  enabled: boolean
  enabledAt: string | null
  backupCodes: number
  fresh: boolean
  required: string[]
  programs: boolean
}

export interface DashboardTwoFactorHeld {
  userId: string
  email: string
  token: string
  createdAt: number
  enabled: boolean
  verifiedAt: number | null
  state: DashboardTwoFactorState
}

export interface DashboardTwoFactorInput {
  code: string
}

export interface DashboardAuthRefusalBody {
  code: string
  message: string
}

export interface DashboardUserSource {
  method: string
}

export interface DashboardSessionCookie {
  pair: string
  ended: boolean
  attributes: string[]
}

export interface DashboardSecurityObjects {
  WORKSPACE_SECURITY: 'workspace_security'
}

export interface DashboardInstanceTwoFactorOutcome {
  done: boolean
  problems: string[]
  wasOn: boolean
}

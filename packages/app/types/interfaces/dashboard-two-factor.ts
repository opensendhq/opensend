import type {
  DashboardTwoFactorCodeMode,
  DashboardTwoFactorSetupStep,
} from '@/types/types/dashboard-two-factor'
import type { DashboardTwoFactorSetup } from '@repo/api/types/interfaces/dashboard-two-factor'
import type { DashboardMemberRole } from '@repo/api/types/types/dashboard-sets'

export interface DashboardTwoFactorSetupSteps {
  IDLE: 'idle'
  STARTING: 'starting'
  STALE: 'stale'
  SCAN: 'scan'
  CODES: 'codes'
}

export interface DashboardTwoFactorCodeModes {
  DISABLE: 'disable'
  CODES: 'codes'
  PROGRAMS_ON: 'programs-on'
  PROGRAMS_OFF: 'programs-off'
}

export interface DashboardTwoFactorSetupState {
  step: DashboardTwoFactorSetupStep
  setup: DashboardTwoFactorSetup | null
  code: string
  problem: string
  busy: boolean
  attempt: number
  backupCodes: string[]
  setCode: (code: string) => void
  start: () => void
  confirm: (code?: string) => void
  signInAgain: () => void
  reset: () => void
}

export interface DashboardTwoFactorSetupFieldsProps {
  state: DashboardTwoFactorSetupState
  stacked?: boolean
}

export interface DashboardTwoFactorCodesProps {
  codes: string[]
  account: string
}

export interface DashboardTwoFactorSetupDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  state: DashboardTwoFactorSetupState
  account: string
}

export interface DashboardTwoFactorCodeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: DashboardTwoFactorCodeMode
  account: string
  required: string[]
}

export interface DashboardTwoFactorCodeCopy {
  title: () => string
  description: () => string
  action: () => string
  failed: () => string
  doneTitle: () => string
  doneDescription: () => string
}

export interface DashboardTwoFactorGateProps {
  onOpened: () => void
}

export interface DashboardSecurityMember {
  id: string
  name: string
  email: string
  role: DashboardMemberRole
  twoFactor: boolean
  you: boolean
}

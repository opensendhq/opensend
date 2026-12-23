import type {
  DashboardAuthOptions,
  DashboardInvitationDetails,
} from '@repo/api/types/interfaces/dashboard'
import type { ReactNode } from 'react'
import type { DashboardAuthProviderId } from '@repo/api/types/types/dashboard-sets'
import type { DashboardSignInStep } from '@/types/types/dashboard-sign-in'

export interface DashboardSignInSteps {
  EMAIL: 'email'
  PASSWORD: 'password'
  CODE: 'code'
  SECOND: 'second'
}

export interface DashboardSignInProviderEntry {
  id: DashboardAuthProviderId
  label: () => string
  off: () => string
}

export interface DashboardSignInState {
  step: DashboardSignInStep
  options: DashboardAuthOptions | undefined
  unreachable: boolean
  email: string
  password: string
  code: string
  problem: string
  fault: string
  notice: string
  busy: boolean
  localCode: string
  prefilled: boolean
  attempt: number
  waitSeconds: number
  botCheck: string | null
  botRound: number
  checking: boolean
  account: string
  second: string
  byBackup: boolean
  setSecond: (code: string) => void
  setByBackup: (on: boolean) => void
  confirmSecond: (code?: string) => void
  leaveSecond: () => void
  setBotToken: (token: string) => void
  setEmail: (email: string) => void
  setPassword: (password: string) => void
  setCode: (code: string) => void
  askForCode: () => void
  signInWithPassword: () => void
  confirmCode: (code?: string) => void
  startAgain: () => void
  continueWith: (provider: DashboardAuthProviderId) => void
}

export interface DashboardSignInBack {
  label: string
  onClick: () => void
  disabled?: boolean
}

export interface DashboardSignInFrameProps {
  title: string
  description: string
  back?: DashboardSignInBack
  children: ReactNode
}

export interface DashboardSignInBodyProps {
  title: string
  description: string
  back?: DashboardSignInBack
  children: ReactNode
}

export interface DashboardPasswordRulesProps {
  password: string
  id?: string
}

export interface DashboardInvitationState {
  loading: boolean
  unreachable: boolean
  details: DashboardInvitationDetails | null
  refusal: string
  name: string
  password: string
  problem: string
  busy: boolean
  setName: (name: string) => void
  setPassword: (password: string) => void
  join: () => void
}

import type { AdminSignInStep } from '@/types/types/admin'
import type {
  AdminSessionBody,
  AdminSignInOptions,
} from '@repo/api/types/interfaces/admin-contract'
import type { RetryHandler } from '@repo/ui/types/types/ui'
import type { ReactNode } from 'react'

export interface AdminRefusal {
  code: string
  text: string
  field: string
}

export interface AdminAccepted<T> {
  body: T
  refusal: null
}

export interface AdminRefused {
  body: null
  refusal: AdminRefusal
}

export interface AdminSessionState {
  admin: AdminSessionBody | null
}

export interface AdminCodeAsked {
  problem: string | null
  localCode: string | null
}

export interface AdminCodeEntered {
  admin: AdminSessionBody | null
  problem: string | null
}

export interface AdminSignInSteps {
  EMAIL: 'email'
  CODE: 'code'
}

export interface AdminNavIds {
  OVERVIEW: 'overview'
  USERS: 'users'
  WORKSPACES: 'workspaces'
  DOMAINS: 'domains'
  SENDS: 'sends'
  SYSTEM_MAILS: 'system-mails'
  VISITS: 'visits'
}

export interface AdminNavGroups {
  MAIN: 'main'
  ACCOUNTS: 'accounts'
  ACTIVITY: 'activity'
}

export interface AdminSignInState {
  checking: boolean
  unreachable: string
  options: AdminSignInOptions
  step: AdminSignInStep
  email: string
  address: string
  code: string
  problem: string
  fault: string
  busy: boolean
  localCode: string
  prefilled: boolean
  waitSeconds: number
  attempt: number
  setEmail: (email: string) => void
  setCode: (code: string) => void
  askForCode: () => void
  confirmCode: (typed?: string) => void
  startAgain: () => void
  retry: RetryHandler
}

export interface AdminSignInPartProps {
  state: AdminSignInState
}

export interface AdminOutOfReachProps {
  message: string
  onRetry: RetryHandler
}

export interface AdminShellProps {
  admin: AdminSessionBody
  notice?: ReactNode
  children: ReactNode
}

export interface AdminSidebarProps {
  admin: AdminSessionBody
}

export interface AdminRootLayoutProps {
  children: ReactNode
}

export interface AdminRootErrorProps {
  error: unknown
}

export interface AdminStatePageProps {
  children: ReactNode
}

export interface AdminCrumb {
  pattern: string
  id: string
  label: string
  href: string
}

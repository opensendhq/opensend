import type { DashboardAuthorizeOutcome } from '@/types/types/dashboard-authorize'
import type { DashboardOauthRequestView } from '@repo/api/types/interfaces/dashboard-oauth'
import type { DashboardKeyAccessLevel } from '@repo/api/types/types/dashboard-sets'

export interface DashboardAuthorizeOutcomes {
  ALLOWED: 'allowed'
  DENIED: 'denied'
}

export interface DashboardAuthorizeChoice {
  value: DashboardKeyAccessLevel
  label: () => string
  description: () => string
}

export interface DashboardAuthorizeAccessProps {
  value: DashboardKeyAccessLevel
  onValueChange: (value: DashboardKeyAccessLevel) => void
}

export interface DashboardAuthorizeState {
  loading: boolean
  unreachable: boolean
  framed: boolean
  view: DashboardOauthRequestView | null
  workspaceId: string
  setWorkspaceId: (workspaceId: string) => void
  access: DashboardKeyAccessLevel
  setAccess: (access: DashboardKeyAccessLevel) => void
  allowed: boolean
  ready: boolean
  confirm: boolean
  code: string
  setCode: (code: string) => void
  busy: boolean
  problem: string
  outcome: DashboardAuthorizeOutcome | null
  allow: () => void
  deny: () => void
}

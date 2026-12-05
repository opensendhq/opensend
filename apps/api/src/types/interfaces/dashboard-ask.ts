import type { DashboardRow } from '#api/types/interfaces/dashboard'
import type {
  DashboardAskRole,
  DashboardChangeState,
  DashboardEffect,
} from '#api/types/types/dashboard-sets'

export interface DashboardAskStep {
  call: string
  title: string
  ok: boolean
}

export interface DashboardAskProposal {
  call: string
  title: string
  description: string
  effect: DashboardEffect
  input: Record<string, unknown>
}

export interface DashboardChatChange {
  call: string
  title: string
  description: string
  effect: DashboardEffect
  input: Record<string, unknown>
  state: DashboardChangeState
  fault?: string
}

export interface DashboardChatEntry {
  id: string
  role: DashboardAskRole
  text?: string
  steps?: DashboardAskStep[]
  change?: DashboardChatChange
  fault?: string
  off?: boolean
}

export interface DashboardChatRow extends DashboardRow {
  userId: string
  title: string
  entries: DashboardChatEntry[]
}

export interface DashboardAskTurn {
  steps: DashboardAskStep[]
  proposal: DashboardAskProposal | null
  fault: unknown
}

export interface DashboardAskFacts {
  product: string
  workspace: string
  person: string
  day: string
  page: string
  tools: string
}

export interface DashboardAskProviderRouting {
  data_collection: string
}

export interface DashboardAskRouting {
  provider: DashboardAskProviderRouting
}

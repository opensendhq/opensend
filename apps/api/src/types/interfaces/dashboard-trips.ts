import type {
  DashboardBatchDraft,
  DashboardBatchDrafts,
  DashboardContactRow,
  DashboardEmailDraft,
  DashboardMemberRow,
  DashboardOutgoing,
  DashboardPlatformLinkRow,
  DashboardSendingDomain,
  DashboardTemplateRow,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardStepResult } from '#api/types/interfaces/dashboard-automations'
import type { DashboardTopicRow } from '#api/types/interfaces/dashboard-people'

export interface DashboardKeptRow {
  turn: number
  text: string | null
  at: number
}

export interface DashboardKeptAsk {
  turn: number
  at: number
}

export interface DashboardKeptRows {
  text: (id: string) => string | null
  asked: () => DashboardKeptAsk
  keep: (id: string, text: string, asked: DashboardKeptAsk) => void
  writing: (id: string) => DashboardKeptAsk
  wrote: (id: string, writing: DashboardKeptAsk, text: string | null) => void
  forget: () => void
}

export interface DashboardHolder {
  personId: string | null
  workspaceId: string | null
}

export interface DashboardHolders {
  of: (mark: string) => DashboardHolder | null
  note: (mark: string, holder: DashboardHolder) => void
}

export interface DashboardAhead {
  seats: DashboardMemberRow[] | null
  workspace: DashboardWorkspaceRow | null
}

export interface DashboardDraftLookups {
  domains: Map<string, Promise<DashboardSendingDomain>>
  templates: Map<string, Promise<DashboardTemplateRow | null>>
  topics: Map<string, Promise<DashboardTopicRow | null>>
  contacts: Promise<Map<string, DashboardContactRow>>
}

export interface DashboardSendAhead {
  link?: Promise<DashboardPlatformLinkRow | null>
  letters?: Promise<DashboardOutgoing[]>
}

export interface DashboardStepAsked {
  reader: Promise<DashboardContactRow | null>
  topic: Promise<DashboardTopicRow | null>
  capped: Promise<DashboardStepResult | null>
  template: Promise<DashboardTemplateRow | null>
  fallbacks: Promise<Record<string, string>>
  link: DashboardSendAhead['link']
}

export interface DashboardDrafted {
  workspace: DashboardWorkspaceRow
  draft: DashboardEmailDraft
}

export interface DashboardBatchDrafted extends DashboardBatchDrafts {
  workspace: DashboardWorkspaceRow
}

export interface DashboardBatchGroup {
  domain: DashboardSendingDomain
  members: DashboardBatchDraft[]
  letters: DashboardOutgoing[]
  hosted: Promise<DashboardOutgoing[]>
}

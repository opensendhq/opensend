import type {
  DashboardDnsConnectionStatus,
  DashboardDnsPublishOutcome,
  DashboardDnsState,
  DashboardDnsZoneKind,
} from '#api/types/types/dashboard-dns'
import type { DashboardDomainRow } from '#api/types/interfaces/dashboard'

export interface DashboardDnsPublishOutcomes {
  PUBLISHED: 'published'
  NEEDS_CHOICE: 'needs_choice'
}

export interface DashboardDnsZoneKinds {
  RESOLVED: 'resolved'
  AMBIGUOUS: 'ambiguous'
  NONE: 'none'
  UNUSABLE: 'unusable'
}

export interface DashboardDnsConnectionStatuses {
  ACTIVE: 'active'
  NEEDS_REAUTH: 'needs_reauth'
  REVOKED: 'revoked'
  ERROR: 'error'
}

export interface DashboardDnsStates {
  UNMANAGED: 'unmanaged'
  READY: 'ready'
  AWAITING_SYNC: 'awaiting_sync'
  AWAITING_SIGNING: 'awaiting_signing'
  CONFLICT: 'conflict'
  BLOCKED: 'blocked'
}

export interface DashboardDnsPlatformWords {
  APPLIED: 'applied'
  SYNCED: 'synced'
  MERGED: 'merged'
  DIFFERENT_VALUE: 'different-value'
  FOUND: 'found'
}

export interface DashboardDnsReturnParams {
  RESULT: 'dnsResult'
  CLAIM: 'dnsClaim'
  ERROR: 'dnsError'
}

export interface DashboardDnsReturnResults {
  CONNECTED: 'connected'
  DENIED: 'denied'
  INCOMPLETE: 'incomplete'
  EXPIRED: 'expired'
}

export interface DashboardDnsConnection {
  id: string
  provider: string
  account: string
  accounts: string[]
  status: DashboardDnsConnectionStatus
  domains: string[]
  records: number
  error: string | null
  createdAt: number
}

export interface DashboardDnsCandidate {
  connectionId: string
  account: string | null
  zoneId: string
  zoneName: string
}

export interface DashboardDnsZoneReading {
  zone: DashboardDnsZoneKind | null
  zoneName: string | null
  connectionId: string | null
  account: string | null
  candidates: DashboardDnsCandidate[]
  state: DashboardDnsState | null
  publishedAt: number | null
  error: string | null
}

export interface DashboardDnsWritten {
  name: string
  type: string
  purpose: string
  merged: boolean
}

export interface DashboardDnsConflict {
  name: string
  type: string | null
  purpose: string | null
  kind: string
  value: string | null
  found: string[]
  detail: string
  replaceable: boolean
}

export interface DashboardDnsFailure {
  name: string
  purpose: string
  error: string
}

export interface DashboardDnsLeft {
  name: string
  type: string
  value: string
  detail: string
}

export interface DashboardDnsPublishedEvent {
  title: string
  detail: string
}

export interface DashboardDnsPublishing {
  outcome: DashboardDnsPublishOutcome
  zoneName: string | null
  connectionId: string | null
  written: DashboardDnsWritten[]
  kept: number
  conflicts: DashboardDnsConflict[]
  failures: DashboardDnsFailure[]
  left: DashboardDnsLeft[]
  event?: DashboardDnsPublishedEvent | null
}

export interface DashboardDnsChoice {
  replace: boolean
  connectionId: string | null
}

export interface DashboardDnsDisconnected {
  removed: number
  restored: number
  left: DashboardDnsLeft[]
}

export interface DashboardDnsPort {
  writer: string | null
  returnsHere: boolean
  turnsReceivingOn: boolean
  connections: (workspaceId: string) => Promise<DashboardDnsConnection[] | null>
  connect: (workspaceId: string, returnUrl: string) => Promise<string>
  claim: (workspaceId: string, code: string) => Promise<DashboardDnsConnection>
  disconnect: (workspaceId: string, id: string) => Promise<DashboardDnsDisconnected>
  zone: (domain: DashboardDomainRow) => Promise<DashboardDnsZoneReading | null>
  publish: (domain: DashboardDomainRow, choice: DashboardDnsChoice) => Promise<DashboardDnsPublishing>
}

export interface DashboardDnsFailureRead {
  status: number | null
  code: string
  message: string
}

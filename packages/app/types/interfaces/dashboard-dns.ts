import type {
  DashboardApiDnsCandidate,
  DashboardApiDnsConflict,
  DashboardApiDomainPublish,
} from '@/types/types/dashboard-dns'

export interface DashboardDnsConnectionsProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export interface DashboardDomainPublishProps {
  domainId: string
  onPublished?: (answer: DashboardApiDomainPublish) => void
}

export interface DashboardDomainPublishDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  conflicts: DashboardApiDnsConflict[]
  candidates: DashboardApiDnsCandidate[]
  connectionId: string
  onConnection: (connectionId: string) => void
  busy: boolean
  onConfirm: () => void
}

export interface DashboardDomainPublishedProps {
  answer: DashboardApiDomainPublish
  title: string
}

export interface DashboardDomainDnsProps {
  domainId: string
  settled: boolean
}

export interface DashboardDnsPublishState {
  open: boolean
  conflicts: DashboardApiDnsConflict[]
}

export interface DashboardDomainTabs {
  DNS: 'dns'
  SETTINGS: 'settings'
  HISTORY: 'history'
}

export interface DashboardDomainActionsProps {
  onRemoved: () => void
}

export interface DashboardDomainActions {
  check: (id: string) => void
  remove: (id: string) => void
  checking: boolean
  deleting: boolean
}

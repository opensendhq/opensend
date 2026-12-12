import type {
  DashboardApiDnsCandidate,
  DashboardApiDnsConflict,
  DashboardApiDnsConnection,
  DashboardApiDomainPublish,
} from '@/types/types/dashboard-dns'

export interface DashboardDnsConnectionsProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export interface DashboardDnsConnectionRowProps {
  connection: DashboardApiDnsConnection
  busy: boolean
  onRemove: (connection: DashboardApiDnsConnection) => void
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
}

export interface DashboardDomainDnsProps {
  domainId: string
}

export interface DashboardDnsPublishState {
  open: boolean
  conflicts: DashboardApiDnsConflict[]
}

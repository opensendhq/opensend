import type { DashboardApiInvitation } from '@/types/types/dashboard-api'

export interface DashboardInvitationsProps {
  onLater?: () => void
}

export interface DashboardInvitationListProps {
  invitations: DashboardApiInvitation[]
  joining: string | null
  busy: boolean
  onJoin: (invitation: DashboardApiInvitation) => void
  onDecline: (invitation: DashboardApiInvitation) => void
}

export interface DashboardInvitationAnswer {
  joining: string | null
  declining: DashboardApiInvitation | null
  busy: boolean
  join: (invitation: DashboardApiInvitation) => void
  ask: (invitation: DashboardApiInvitation | null) => void
  decline: () => void
}

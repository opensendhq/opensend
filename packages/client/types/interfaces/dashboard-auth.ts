import type { DashboardInvitationDetails } from '@repo/api/types/interfaces/dashboard'

export interface DashboardInvitationRead {
  details: DashboardInvitationDetails | null
  refusal: string
}

export interface DashboardResetRead {
  email: string
  refusal: string
}

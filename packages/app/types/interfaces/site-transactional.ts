import type { DashboardEmailStatus } from '@repo/api/types/types/dashboard-sets'

export interface SiteTransactionalStepIds {
  FIND: 'find'
  REASON: 'reason'
  ASKED: 'asked'
  STOPPED: 'stopped'
}

export interface SiteTransactionalMail {
  id: string
  to: string
  subject: () => string
  end: DashboardEmailStatus
}

export interface SiteTransactionalEvent {
  status: DashboardEmailStatus
  time: string
  detail?: () => string
}

export interface SiteTransactionalSubjectProps {
  subject: string
  to: string
}

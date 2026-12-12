import type { DashboardContactRow } from '#api/types/interfaces/dashboard'
import type { DashboardTopicRow } from '#api/types/interfaces/dashboard-people'

export interface DashboardEmailReaders {
  to: string[]
  cc: string[]
  bcc: string[]
}

export interface DashboardTopicLeave {
  address: string
  reason: string
}

export interface DashboardTopicReach extends DashboardEmailReaders {
  topic: DashboardTopicRow
  left: DashboardTopicLeave[]
  sole: DashboardContactRow | null
}

export interface DashboardTopicalBody {
  html: string | null
  text: string | null
}

export interface DashboardTopicalInput extends DashboardEmailReaders, DashboardTopicalBody {
  topicId: string | undefined
  headers: Record<string, string>
}

export interface DashboardTopicalEmail extends DashboardEmailReaders, DashboardTopicalBody {
  topicId: string | null
  headers: Record<string, string>
  note: string
  unsent: string | null
}

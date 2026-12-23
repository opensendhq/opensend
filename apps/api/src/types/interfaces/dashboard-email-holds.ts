import type {
  DashboardDomainRow,
  DashboardEmailRow,
  DashboardRow,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardEmailReaders,
  DashboardTopicalBody,
} from '#api/types/interfaces/dashboard-email-topics'

export interface DashboardHeldFile {
  filename: string
  contentType: string | null
  path: string | null
  key: string | null
  contentId?: string | null
}

export interface DashboardHeldHeaders {
  headers: Record<string, string>
}

export interface DashboardHeldLetter
  extends DashboardEmailReaders,
    DashboardTopicalBody,
    DashboardHeldHeaders {
  note: string
}

export interface DashboardHeldSender {
  domain: DashboardDomainRow | null
  waits: boolean
}

export interface DashboardHeldEmailRow extends DashboardRow {
  dueAt: number | null
  topicId: string | null
  html: string | null
  text: string | null
  files: DashboardHeldFile[]
  dedupe: string | null
  counted: number
  letter: DashboardHeldHeaders | null
}

export interface DashboardHeldLook {
  letter: DashboardHeldLetter | null
  unsent: string | null
}

export interface DashboardHeldHandOver {
  email: DashboardEmailRow
  sent: boolean
}

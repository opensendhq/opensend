import type { DashboardContactsImportPhase } from '@/types/types/dashboard-contacts-import'
import type { DashboardApiAudience } from '@/types/types/dashboard-api'

export interface DashboardContactsImportPhases {
  IDLE: 'idle'
  RUNNING: 'running'
  DONE: 'done'
}

export interface DashboardContactsImportColumn {
  index: number
  header: string
}

export interface DashboardContactsImportProperty extends DashboardContactsImportColumn {
  key: string
  type: string
}

export interface DashboardContactsImportKnownProperty {
  key: string
  type: string
}

export interface DashboardContactDraft {
  row: number
  email: string
  firstName: string
  lastName: string
  properties: Record<string, string | number | boolean>
}

export interface DashboardContactsImportRefusal {
  row: number
  email: string
  reason: string
}

export interface DashboardContactsImportPlan {
  email: DashboardContactsImportColumn | null
  names: DashboardContactsImportColumn[]
  properties: DashboardContactsImportProperty[]
  ignored: string[]
  drafts: DashboardContactDraft[]
  skipped: DashboardContactsImportRefusal[]
}

export interface DashboardContactsImportJob {
  plan: DashboardContactsImportPlan
  audienceId: string | null
  audienceName: string | null
}

export interface DashboardContactsImportState {
  phase: DashboardContactsImportPhase
  done: number
  added: number
  joined: number
  known: number
  refused: DashboardContactsImportRefusal[]
  halted: string | null
}

export interface DashboardContactsImporter {
  state: DashboardContactsImportState
  run: (job: DashboardContactsImportJob) => Promise<void>
  stop: () => void
  reset: () => void
}

export interface DashboardContactsImportProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  audienceId?: string
  audienceName?: string
  audiences?: readonly DashboardApiAudience[]
}

export interface DashboardContactsImportRunProps {
  job: DashboardContactsImportJob | null
  importer: DashboardContactsImporter
  onClose: () => void
}

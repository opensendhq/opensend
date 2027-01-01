import type {
  DmarcCheck,
  DmarcReport,
  DmarcRow,
  DmarcView,
} from '@/types/interfaces/dmarc-report'
import type { DmarcFileError } from '@/types/types/dmarc-report'
import type { SiteToolFindingKind } from '@/types/types/site-tools'
import type { SiteToolDmarcExampleId } from '@/types/types/site-tool-dmarc-report-viewer'

export interface SiteToolDmarcFilters {
  ALL: 'all'
  FAILING: 'failing'
  PASSING: 'passing'
}

export interface SiteToolDmarcCsvColumns {
  ADDRESS: 'source_ip'
  MESSAGES: 'count'
  FROM: 'header_from'
  DMARC: 'dmarc'
  DISPOSITION: 'disposition'
  DKIM_ALIGNED: 'dkim_aligned'
  DKIM: 'dkim_results'
  SPF_ALIGNED: 'spf_aligned'
  SPF: 'spf_results'
  ENVELOPE_FROM: 'envelope_from'
  ENVELOPE_TO: 'envelope_to'
  REASONS: 'reasons'
  REPORTERS: 'reported_by'
}

export interface SiteToolDmarcExampleIds {
  OLD: 'old'
  NEW: 'new'
  BOTH: 'both'
}

export interface SiteToolDmarcAdviceFacts {
  domain: string
  messages: string
  failing: string
  count: string
  days: string
}

export interface SiteToolDmarcAdvice {
  kind: SiteToolFindingKind
  title: (facts: SiteToolDmarcAdviceFacts) => string
  line: (facts: SiteToolDmarcAdviceFacts) => string
}

export interface SiteToolDmarcExample {
  id: SiteToolDmarcExampleId
  label: () => string
  texts: string[]
}

export interface SiteToolDmarcFile {
  id: string
  name: string
  reports: DmarcReport[]
  error: DmarcFileError | null
  line: number | null
}

export interface SiteToolDmarcState {
  files: SiteToolDmarcFile[]
  text: string
  pasted: SiteToolDmarcFile | null
  reading: boolean
  view: DmarcView | null
  onFiles: (files: File[]) => void
  onText: (text: string) => void
  onRemove: (id: string) => void
  onClear: () => void
  onExample: (id: string) => void
}

export interface SiteToolDmarcInputProps {
  state: SiteToolDmarcState
}

export interface SiteToolDmarcFilesProps {
  files: SiteToolDmarcFile[]
  onRemove: (id: string) => void
}

export interface SiteToolDmarcAnswerProps {
  state: SiteToolDmarcState
}

export interface SiteToolDmarcSummaryProps {
  view: DmarcView
}

export interface SiteToolDmarcSourcesProps {
  rows: DmarcRow[]
}

export interface SiteToolDmarcReportsProps {
  reports: DmarcReport[]
}

export interface SiteToolDmarcCheckProps {
  check: DmarcCheck
  signature: boolean
}

export interface SiteToolDmarcTreatmentProps {
  row: DmarcRow
}

export interface SiteToolDmarcLookupProps {
  address: string
}

import type {
  EmlBodyCheck,
  EmlFile,
  EmlFinding,
  EmlHeader,
  EmlHop,
  EmlMessage,
  EmlReport,
  EmlResult,
  EmlResults,
} from '@/types/interfaces/eml'
import type { EmlViewerExampleId } from '@/types/types/site-tool-eml-viewer'
import type { SiteToolBytes } from '@/types/types/site-tool-bytes'
import type { SiteToolId } from '@/types/types/site-tools'
import type { EmlError } from '@/types/types/eml'

export interface EmlViewerViews {
  MESSAGE: 'message'
  TEXT: 'text'
  FILES: 'files'
  HEADERS: 'headers'
  ROUTE: 'route'
  SOURCE: 'source'
}

export interface EmlViewerExampleIds {
  ORDER: 'order'
  FORGED: 'forged'
  FORWARDED: 'forwarded'
}

export interface EmlViewerExample {
  id: EmlViewerExampleId
  label: () => string
  text: string
}

export interface EmlViewerSlot {
  title: () => string
  line: () => string
}

export interface EmlViewerAction {
  tool: SiteToolId
  label: () => string
}

export interface EmlViewerOpened {
  name: string
  bytes: SiteToolBytes
}

export interface EmlViewerChecked {
  message: EmlMessage
  checks: EmlBodyCheck[]
}

export interface EmlViewerState {
  text: string
  opened: EmlViewerOpened | null
  trail: EmlFile[]
  error: EmlError | null
  report: EmlReport | null
  findings: EmlFinding[]
  onText: (text: string) => void
  onFiles: (files: File[]) => void
  onExample: (id: string) => void
  onClear: () => void
  onOpen: (file: EmlFile) => void
  onBack: () => void
}

export interface EmlViewerStateProps {
  state: EmlViewerState
}

export interface EmlViewerOpenedProps {
  opened: EmlViewerOpened
  onRemove: () => void
}

export interface EmlViewerBackProps {
  onBack: () => void
}

export interface EmlViewerViewsProps {
  report: EmlReport
  name: string
  inner: string
  onOpen: (file: EmlFile) => void
  onBack: () => void
}

export interface EmlViewerReportProps {
  report: EmlReport
}

export interface EmlViewerSourceProps {
  message: EmlMessage
  name: string
}

export interface EmlViewerFilesProps {
  files: EmlFile[]
  onOpen: (file: EmlFile) => void
}

export interface EmlViewerFileProps {
  file: EmlFile
  onOpen: (file: EmlFile) => void
}

export interface EmlViewerHeadersProps {
  headers: EmlHeader[]
  checks: EmlResults[]
}

export interface EmlViewerResultsProps {
  checks: EmlResults[]
}

export interface EmlViewerResultProps {
  result: EmlResult
}

export interface EmlViewerResultRow {
  id: string
  result: EmlResult
}

export interface EmlViewerResultGroup {
  id: string
  server: string
  rows: EmlViewerResultRow[]
}

export interface EmlViewerRouteProps {
  hops: EmlHop[]
}

export interface EmlViewerHeaderRow extends EmlHeader {
  id: string
  plain: string
}

export interface EmlTookStep {
  size: number
  unit: string
}

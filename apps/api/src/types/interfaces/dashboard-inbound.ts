import type { DashboardInboundRow } from '#api/types/interfaces/dashboard'
import type { DashboardStorageEntry } from '#api/types/interfaces/dashboard-storage'
import type { DashboardBytes, DashboardFileBody } from '#api/types/types/dashboard-images'
import type {
  DashboardInboundBodyCause,
  DashboardInboundDisposition,
  DashboardInboundFault,
  DashboardInboundFileCause,
  DashboardInboundFileState,
  DashboardInboundRawOutcome,
} from '#api/types/types/dashboard-inbound'

export interface DashboardInboundFileStates {
  PENDING: 'pending'
  STORED: 'stored'
  TOO_LARGE: 'too_large'
  NOT_KEPT: 'not_kept'
  REMOVED: 'removed'
}

export interface DashboardInboundFileCauses {
  STORAGE_FULL: 'storage_full'
  EXPIRED: 'expired'
  OFF: 'off'
  ADDRESS: 'address'
  BEFORE: 'before'
  INFECTED: 'infected'
}

export interface DashboardSenderChecks {
  VERIFIED: 'verified'
  FAILED: 'failed'
  UNKNOWN: 'unknown'
}

export interface DashboardInboundBodyCauses {
  STORAGE_FULL: 'storage_full'
  PRIVATE: 'private'
}

export interface DashboardSecretLetter {
  subject: string
  text: string
}

export interface DashboardInboundBody {
  text: string | null
  html: string | null
  cause: DashboardInboundBodyCause | null
}

export interface DashboardInboundDispositions {
  INLINE: 'inline'
  ATTACHMENT: 'attachment'
}

export interface DashboardInboundRawOutcomes {
  READ: 'read'
  MISMATCH: 'mismatch'
  FAILED: 'failed'
  SKIPPED: 'skipped'
  GONE: 'gone'
}

export interface DashboardInboundFaults {
  ADDRESS: 'address'
  REDIRECTS: 'redirects'
  UNREACHABLE: 'unreachable'
  SLOW: 'slow'
  REFUSED: 'refused'
  EMPTY: 'empty'
  SEALED: 'sealed'
  STORAGE: 'storage'
}

export interface DashboardInboundFile {
  id: string
  filename: string
  mimeType: string
  size: number
  state: DashboardInboundFileState
  key: string | null
  link: string | null
  expiresAt: number | null
  attempts: number
  contentId: string | null
  disposition: DashboardInboundDisposition | null
  cause: DashboardInboundFileCause | null
}

export interface DashboardInboundFileMeta {
  id: string
  filename: string
  mimeType: string
  size: number
  contentId: string | null
  disposition: DashboardInboundDisposition | null
}

export interface DashboardInboundRaw {
  link: string
  size: number
  expiresAt: number
  attempts: number
  files: number
}

export interface DashboardInboundPart {
  type: string
  filename: string | null
  plainName: boolean
  contentId: string | null
  disposition: DashboardInboundDisposition | null
}

export interface DashboardInboundPartsRead {
  parts: DashboardInboundPart[] | null
  retry: boolean
}

export interface DashboardInboundRawRead {
  outcome: DashboardInboundRawOutcome
  parts: DashboardInboundPart[]
}

export interface DashboardInboundFetchedFile {
  ok: true
  body: ReadableStream<Uint8Array>
}

export interface DashboardInboundFetchFailure {
  ok: false
  fault: DashboardInboundFault
}

export interface DashboardInboundBudget {
  until: number
  bytes: number
  files: number
  timeoutMs: number
  lanes: number
  capped: boolean
}

export interface DashboardInboundCopy {
  file: DashboardInboundFile
  stored: string | null
  skipped: boolean
}

export interface DashboardInboundChoice {
  chosen: DashboardInboundFile[]
  full: DashboardInboundFile[]
}

export interface DashboardInboundSettling {
  files: DashboardInboundFile[]
  stored: DashboardStorageEntry[]
  change: (current: DashboardInboundRow, files: DashboardInboundFile[]) => DashboardInboundRow
}

export interface DashboardInboundDownloadToken {
  workspaceId: string
  inboundId: string
  attachmentId: string
  expiresAt: number
}

export interface DashboardInboundDownloadLink {
  url: string
  inlineUrl: string | null
  expiresAt: number
}

export interface DashboardLinkedFile {
  id: string
  type: string
}

export interface DashboardServedFile {
  filename: string
  key: string
}

export interface DashboardInboundServed {
  filename: string
  body: DashboardFileBody
  type: string
}

export interface DashboardInboundSniffed {
  head: DashboardBytes
  body: DashboardFileBody
}

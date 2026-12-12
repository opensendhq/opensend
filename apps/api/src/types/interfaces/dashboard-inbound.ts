import type {
  DashboardInboundFault,
  DashboardInboundFileState,
} from '#api/types/types/dashboard-inbound'

export interface DashboardInboundFileStates {
  PENDING: 'pending'
  STORED: 'stored'
  TOO_LARGE: 'too_large'
  NOT_KEPT: 'not_kept'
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
}

export interface DashboardInboundFileMeta {
  id: string
  filename: string
  mimeType: string
  size: number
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

export interface DashboardInboundDownloadToken {
  workspaceId: string
  inboundId: string
  attachmentId: string
  expiresAt: number
}

export interface DashboardInboundDownloadLink {
  url: string
  expiresAt: number
}

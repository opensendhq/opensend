import type {
  DashboardOutgoing,
  DashboardRow,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type { DashboardDesign } from '#api/types/interfaces/dashboard-design'
import type {
  DashboardBytes,
  DashboardFileBody,
  DashboardImageStatus,
  DashboardImageType,
} from '#api/types/types/dashboard-images'

export interface DashboardImageStatuses {
  PENDING: 'pending'
  READY: 'ready'
  FAILED: 'failed'
}

export interface DashboardImageTypes {
  PNG: 'image/png'
  JPEG: 'image/jpeg'
  GIF: 'image/gif'
  WEBP: 'image/webp'
}

export interface DashboardImageFaults {
  ADDRESS: 'address'
  REDIRECT: 'redirect'
  REDIRECTS: 'redirects'
  UNREACHABLE: 'unreachable'
  SLOW: 'slow'
  TYPE: 'type'
  SVG: 'svg'
  LARGE: 'large'
  EMPTY: 'empty'
  MISMATCH: 'mismatch'
  STORAGE: 'storage'
}

export interface DashboardImageOrigins {
  ADDRESS: 'address'
  UPLOAD: 'upload'
}

export interface DashboardImageRow extends DashboardRow {
  source: string
  status: DashboardImageStatus
  key: string | null
  type: DashboardImageType | null
  size: number | null
  reason: string | null
  attempts: number
  dueAt: number | null
}

export interface DashboardImageBody {
  design: DashboardDesign | null
  html: string | null
}

export interface DashboardDownloadedImage {
  ok: true
  type: DashboardImageType
  bytes: DashboardBytes
}

export interface DashboardDownloadFailure {
  ok: false
  reason: string
}

export interface DashboardImageCopied {
  ok: true
  key: string
  type: DashboardImageType
  size: number
}

export interface DashboardUploadedImage {
  type: DashboardImageType
  bytes: DashboardBytes
  binary: string
}

export interface DashboardBucketMeta {
  contentType?: string
}

export interface DashboardBucketOptions {
  httpMetadata?: DashboardBucketMeta
}

export interface DashboardBucketObject {
  size: number
  httpMetadata?: DashboardBucketMeta
  body: ReadableStream<Uint8Array>
}

export interface DashboardBucket {
  put(key: string, value: DashboardBytes, options?: DashboardBucketOptions): Promise<unknown>
  get(key: string): Promise<DashboardBucketObject | null>
  delete(keys: string[]): Promise<void>
}

export interface DashboardStoredFile {
  body: DashboardFileBody
  type: string
  size: number
}

export interface DashboardMemoryFile {
  bytes: DashboardBytes
  type: string
}

export interface DashboardFilesPort {
  put: (key: string, bytes: DashboardBytes, type: string) => Promise<void>
  get: (key: string) => Promise<DashboardStoredFile | null>
  remove: (keys: string[]) => Promise<void>
}

export interface DashboardImageHost {
  files: DashboardFilesPort
  origin: string
}

export interface DashboardHandOver {
  letter: DashboardOutgoing
  handed: DashboardTransportResult | undefined
}

export interface DashboardHandOvers {
  batch: DashboardOutgoing[]
  results: (DashboardTransportResult | undefined)[] | undefined
}

import type {
  DashboardOutgoing,
  DashboardRow,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type { DashboardDesign } from '#api/types/interfaces/dashboard-design'
import type { DashboardDesignFontWeightRange } from '#api/types/types/dashboard-design'
import type {
  DashboardBytes,
  DashboardFileBody,
  DashboardHostedKind,
  DashboardHostedType,
  DashboardImageStatus,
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

export interface DashboardFontTypes {
  WOFF2: 'font/woff2'
  WOFF: 'font/woff'
  TTF: 'font/ttf'
  OTF: 'font/otf'
}

export interface DashboardHostedKinds {
  IMAGE: 'image'
  FONT: 'font'
}

export interface DashboardHostedFont {
  family: string
  file: string
  fallback: string
  weight: DashboardDesignFontWeightRange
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
  FULL: 'full'
}

export interface DashboardImageOrigins {
  ADDRESS: 'address'
  UPLOAD: 'upload'
}

export interface DashboardImageRow extends DashboardRow {
  source: string
  kind?: DashboardHostedKind
  status: DashboardImageStatus
  key: string | null
  type: DashboardHostedType | null
  size: number | null
  reason: string | null
  attempts: number
  dueAt: number | null
}

export interface DashboardImageBody {
  design: DashboardDesign | null
  html: string | null
}

export interface DashboardImageStep {
  kind: string
  design?: DashboardDesign | null
  html?: string | null
}

export interface DashboardImageSteps {
  steps: DashboardImageStep[]
}

export interface DashboardDownloadedImage {
  ok: true
  type: DashboardHostedType
  bytes: DashboardBytes
}

export interface DashboardDownloadFailure {
  ok: false
  reason: string
}

export interface DashboardImageCopied {
  ok: true
  key: string
  type: DashboardHostedType
  size: number
}

export interface DashboardUploadedImage {
  type: DashboardHostedType
  bytes: DashboardBytes
  binary: string
}

export interface DashboardHostedAddress {
  address: string
  kind: DashboardHostedKind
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

export interface DashboardBucketEntry {
  key: string
}

export interface DashboardBucketListOptions {
  prefix?: string
  cursor?: string
}

export interface DashboardBucketListing {
  objects: DashboardBucketEntry[]
  truncated: boolean
  cursor?: string
}

export interface DashboardBucket {
  put(key: string, value: DashboardFileBody, options?: DashboardBucketOptions): Promise<unknown>
  get(key: string): Promise<DashboardBucketObject | null>
  delete(keys: string[]): Promise<void>
  list(options: DashboardBucketListOptions): Promise<DashboardBucketListing>
}

export interface DashboardFixedLengthStream {
  readable: ReadableStream<Uint8Array>
  writable: WritableStream<Uint8Array>
}

export interface DashboardStreamRuntime {
  FixedLengthStream?: new (size: number) => DashboardFixedLengthStream
}

export interface DashboardEdgeCache {
  match: (address: Request) => Promise<Response | undefined>
  put: (address: Request, copy: Response) => Promise<void>
  delete: (address: Request) => Promise<boolean>
}

export interface DashboardEdgeCaches {
  default?: DashboardEdgeCache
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
  put: (key: string, body: DashboardFileBody, type: string, size?: number) => Promise<void>
  get: (key: string) => Promise<DashboardStoredFile | null>
  remove: (keys: string[]) => Promise<void>
  removeUnder: (prefix: string) => Promise<number>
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

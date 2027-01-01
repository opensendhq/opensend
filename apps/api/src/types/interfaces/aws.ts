import type { AwsMethod, AwsService } from '#api/types/types/aws'
import type { DashboardBytes } from '#api/types/types/dashboard-images'
import type { DashboardPlatformFetch } from '#api/types/types/dashboard-platform'

export interface AwsServices {
  SES: 'ses'
  SNS: 'sns'
  SQS: 'sqs'
  S3: 's3'
  STS: 'sts'
}

export interface AwsMethods {
  GET: 'GET'
  HEAD: 'HEAD'
  POST: 'POST'
  PUT: 'PUT'
  DELETE: 'DELETE'
}

export interface AwsCodes {
  KEY_REFUSED: 'key_refused'
  NOT_ALLOWED: 'not_allowed'
  ADDRESS_UNSAFE: 'address_unsafe'
  NO_ANSWER: 'no_answer'
  CLOCK_WRONG: 'clock_wrong'
  REGION_CLOSED: 'region_closed'
  TOO_LARGE: 'too_large'
}

export interface AwsKey {
  region: string
  accessKeyId: string
  secretAccessKey: string
}

export interface AwsSigning {
  key: AwsKey
  service: string
  method: string
  host: string
  path: string
  query: Record<string, string>
  headers: Record<string, string>
  body: DashboardBytes
  at: number
}

export interface AwsXmlNode {
  name: string
  text: string
  children: AwsXmlNode[]
}

export interface AwsTurns {
  isBusy: () => boolean
  taken: () => Promise<boolean>
}

export interface AwsRequest {
  service: AwsService
  method: AwsMethod
  needs: string
  path?: string
  bucket?: string
  query?: Record<string, string>
  headers?: Record<string, string>
  body?: string
  room?: number
  alone?: boolean
  once?: boolean
  timeoutMs?: number
  signal?: AbortSignal
  reasons?: Record<string, string>
}

export interface AwsAnswer {
  status: number
  bytes: DashboardBytes
}

export interface AwsRestRequest {
  method: AwsMethod
  path: string
  needs: string
  query?: Record<string, string>
  body?: unknown
  alone?: boolean
  once?: boolean
  timeoutMs?: number
  reasons?: Record<string, string>
}

export interface AwsQueryRequest {
  service: AwsService
  operation: string
  params?: Record<string, string>
  timeoutMs?: number
  reasons?: Record<string, string>
}

export interface AwsJsonRequest {
  operation: string
  body: unknown
  needs?: string
  once?: boolean
  timeoutMs?: number
  signal?: AbortSignal
  reasons?: Record<string, string>
}

export interface AwsFailureOptions {
  status: number | null
  code: string
  message: string
  retryAfter: number | null
}

export interface AwsFailureFacts extends AwsFailureOptions {
  unreachable: boolean
  unknown: boolean
  throttled: boolean
  missing: boolean
}

export interface AwsRefusal {
  code: string
  message: string
}

export interface AwsClientOptions {
  key: AwsKey
  now: () => number
  wait: (ms: number) => Promise<unknown>
  baseUrl?: string | null
  fetcher?: DashboardPlatformFetch
  timeoutMs?: number
}

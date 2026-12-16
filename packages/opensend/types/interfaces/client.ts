import type { OpenSendEffect } from '#opensend/types/types/methods'
import type { OpenSendFetch } from '#opensend/types/types/client'

export interface OpenSendOptions {
  baseUrl?: string
  fetch?: OpenSendFetch
  timeoutMs?: number
  maxRetries?: number
}

export interface OpenSendRequestOptions {
  idempotencyKey?: string
  signal?: AbortSignal
  timeoutMs?: number
}

export interface OpenSendConfig {
  apiKey: string
  baseUrl: string
  fetch: OpenSendFetch
  timeoutMs: number
  maxRetries: number
  agent?: string
}

export interface OpenSendMethod {
  name: string
  namespace: string
  call: string
  verb: string
  path: string
  title: string
  description: string
  effect: OpenSendEffect
  tool: string | null
  idOnly: boolean
}

export interface OpenSendRequest {
  verb: string
  path: string
  query: string
  body: string | null
  options: OpenSendRequestOptions
}

export interface OpenSendErrorCause {
  cause?: unknown
}

export interface OpenSendErrorDetail {
  status: number | null
  code: string
  type: string | null
  requestId: string | null
  retryAfter?: number | null
}

export interface OpenSendPage<Item> {
  data: Item[]
  hasMore?: boolean
  next?: string | null
}

export interface OpenSendPageFields {
  AFTER: 'after'
  CURSOR: 'cursor'
  OFFSET: 'offset'
  LIMIT: 'limit'
  BEFORE: 'before'
}

export interface OpenSendErrorCodes {
  MISSING_KEY: 'missing_api_key'
  MISSING_PARAMETER: 'missing_parameter'
  NETWORK: 'network_error'
  TIMEOUT: 'timeout'
  UNEXPECTED: 'unexpected_response'
  INVALID_SIGNATURE: 'invalid_signature'
  ABORTED: 'aborted'
  INVALID_OPTION: 'invalid_option'
  BROWSER: 'browser_refused'
}

export interface OpenSendWebhookCheck {
  payload: string
  signature: string | null | undefined
  secret: string
  toleranceSeconds?: number
  now?: number
}

export interface OpenSendWebhookEvent {
  id: string
  type: string
  createdAt: string
  data: Record<string, unknown>
}

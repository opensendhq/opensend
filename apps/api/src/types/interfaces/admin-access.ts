import type { JSONWebKeySet, JWTPayload } from 'jose'

export interface AdminAccessApplication {
  TEAM_URL: string
  AUDIENCE: string
  TOKEN_HEADER: string
  TOKEN_TYPE: string
  ALGORITHMS: string[]
  REQUIRED_CLAIMS: string[]
  CLOCK_TOLERANCE_SECONDS: number
}

export interface AdminAccessKeys {
  URL: string
  TTL: number
  REFETCH_COOLDOWN: number
  MAX_STALE: number
  TIMEOUT: number
  REDIRECT: RequestRedirect
  KEY_TYPE: string
  KEY_USE: string
  KEY_OPERATION: string
  KEY_KIND: string
  ALGORITHM: string
  MIN_KEY_BITS: number
}

export interface AdminAccessKeySetState {
  value: JSONWebKeySet | null
  expiresAt: number
  failedAt: number
  readingUntil: number
}

export interface AdminAccessClaims extends JWTPayload {
  type?: string
  email?: string
  common_name?: string
  identity_nonce?: string
  country?: string
}

export interface AdminAccessKeyErrors {
  READING: string
  FAILED_LATELY: string
  STATUS: string
  NOT_A_SET: string
  NONE_USABLE: string
}

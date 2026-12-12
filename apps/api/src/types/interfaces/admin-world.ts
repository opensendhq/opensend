import type {
  AdminAuth,
  AdminBillingPort,
  AdminEnv,
  AdminPorts,
} from '#api/types/interfaces/admin'
import type { AdminWorldMail } from '#api/types/types/admin-world'
import type { JWTPayload, KeyLike } from 'jose'

export interface AdminWorldMails {
  ON: 'on'
  OFF: 'off'
  FAILING: 'failing'
}

export interface AdminWorldAddresses {
  PANEL: string
  API: string
  LOCAL_PANEL: string
  LOCAL_API: string
  ADA: string
  GRACE: string
  EVE: string
}

export interface AdminTokenOptions {
  key?: KeyLike
  kid?: string
  claims?: JWTPayload
  issuer?: string
  audience?: string
  expiresIn?: string
}

export interface AdminWorldAccount {
  admin?: boolean
  verified?: boolean
}

export interface AdminWorldOptions {
  env?: AdminEnv
  admins?: string[]
  mail?: AdminWorldMail
  ports?: (env: AdminEnv) => AdminPorts
  holds?: boolean
  token?: string
  host?: string
  panel?: string
  auth?: (made: AdminAuth | null) => AdminAuth | null
  billing?: AdminBillingPort | null
}

export interface AdminCallAnswer {
  status: number
  body: any
  cookies: string[]
  headers: Headers
}

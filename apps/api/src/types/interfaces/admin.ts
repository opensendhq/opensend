import type {
  AdminSessionBody,
  AdminSignInOptions,
} from '#api/types/interfaces/admin-contract'
import type { DashboardSqlDatabase } from '#api/types/interfaces/dashboard'
import type { AdminDefer, AdminMail } from '#api/types/types/admin'
import type { AdminErrorCode } from '#api/types/types/admin-contract'
import type { ErrorType } from '#api/types/types/rest'
import type { ExecutionContext } from 'hono'

export interface AdminEnv {
  DB?: DashboardSqlDatabase
  ADMIN_APP_URL?: string
  ADMIN_API_URL?: string
  ADMIN_AUTH_SECRET?: string
  NEXTMAIL_API_KEY?: string
  NEXTMAIL_API_URL?: string
  MAIL_FROM?: string
  SUPPORT_EMAIL?: string
  APP_URL?: string
  AUTH_DEV_CODES?: string
  POLAR_ACCESS_TOKEN?: string
  POLAR_SERVER?: string
}

export interface AdminWorker {
  fetch: (request: Request, env: AdminEnv, context: ExecutionContext) => Promise<Response>
}

export interface AdminPorts {
  mail: AdminMail | null
  appUrl: string | null
  wait: (ms: number) => Promise<void>
  billing?: AdminBillingPort | null
}

export interface AdminBillingPort {
  orders: (workspaceId: string) => Promise<unknown>
  subscriptions: (workspaceId: string) => Promise<unknown>
  customer: (workspaceId: string) => Promise<unknown>
}

export interface AdminAuthAnswer {
  refusal: AdminErrorCode | null
  cookies: string[]
}

export interface AdminSignInAnswer extends AdminAuthAnswer {
  admin: AdminSessionBody | null
}

export interface AdminSessionAnswer {
  admin: AdminSessionBody | null
  cookies: string[]
}

export interface AdminAuth {
  options(request: Request): AdminSignInOptions
  sendCode(request: Request, defer: AdminDefer): Promise<AdminAuthAnswer>
  signIn(request: Request): Promise<AdminSignInAnswer>
  signOut(request: Request): Promise<AdminAuthAnswer>
  adminOf(request: Request): Promise<AdminSessionAnswer>
  devCodeFor(request: Request, email: string): string | null
}

export interface AdminGroupSlots {
  auth: (env: AdminEnv) => AdminAuth | null
  ports: (env: AdminEnv) => AdminPorts | null
}

export interface AdminErrorDetail {
  status: number
  type: ErrorType
  message: string
  messageKey: string
}

export interface AdminMethods {
  GET: 'GET'
  HEAD: 'HEAD'
  POST: 'POST'
  OPTIONS: 'OPTIONS'
}

export interface AdminLogEvents {
  ACCESS_REFUSED: string
  ACCESS_UNAVAILABLE: string
  MISCONFIGURED: string
  ORIGIN_REFUSED: string
  HANDLER_THREW: string
  CODE_NOT_ADMIN: string
  CODE_CAPPED: string
  CODE_UNSENT: string
  CODE_UNMADE: string
  GUESS_CAPPED: string
  CODE_LOCAL: string
  USER_NOT_ADMIN: string
  SESSION_NOT_ADMIN: string
  SIGNED_IN: string
}

export interface AdminCodeThrottles {
  NETWORK: string
  EMAIL: string
  EMAIL_DAY: string
}

export interface AdminCap {
  kind: string
  perNetwork: boolean
  max: number
  windowMs: number
}

export interface AdminAuthFields {
  EMAIL: string
  CODE: string
  TYPE: string
}

export interface AdminCodeMade {
  response: Response
  code: string
}

export interface AdminSessionUser {
  id: string
  email: string
  name: string
}

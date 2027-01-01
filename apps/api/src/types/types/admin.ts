import type { AdminEnv } from '#api/types/interfaces/admin'
import type {
  AdminChangeRequest,
  AdminChangeResult,
  AdminEditField,
  AdminReadRequest,
} from '#api/types/interfaces/admin-data'
import type {
  AdminUserProfile,
  AdminWorkspaceSettings,
} from '#api/types/interfaces/admin-contract'
import type {
  DashboardSystemMail,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type { adminAuthSchema } from '#api/db/admin-auth-schema'
import type { BetterAuthOptions } from 'better-auth'
import type { DrizzleD1Database } from 'drizzle-orm/d1'

export type AdminHonoEnv = {
  Bindings: AdminEnv
  Variables: {
    requestId: string
    appOrigin: string | null
  }
}

export type AdminMail = (mail: DashboardSystemMail) => Promise<DashboardTransportResult>

export type AdminSecretName = keyof Omit<AdminEnv, 'DB' | 'FILES'>

export type AdminCookieAttributes = NonNullable<
  NonNullable<BetterAuthOptions['advanced']>['defaultCookieAttributes']
>

export type AdminAuthFieldValues = Record<string, string>

export type AdminDefer = (work: Promise<unknown>) => void

export type AdminDatabase = DrizzleD1Database<typeof adminAuthSchema>

export type AdminRead = (request: AdminReadRequest) => Promise<unknown>

export type AdminChangeRun = (request: AdminChangeRequest) => Promise<AdminChangeResult>

export type AdminWorkspaceField = keyof AdminWorkspaceSettings

export type AdminUserField = keyof AdminUserProfile

export type AdminWorkspaceEditFields = Record<AdminWorkspaceField, AdminEditField>

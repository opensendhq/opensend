import type { AdminRoleCommand } from '#api/types/types/admin-role'

export interface AdminRoleCommands {
  LIST: 'list'
  GRANT: 'grant'
  REVOKE: 'revoke'
}

export interface AdminRoleRequest {
  command: AdminRoleCommand
  address: string
  prod: boolean
  apply: boolean
}

export interface AdminRoleAccount {
  email: string
  name: string
  verified: number
  admin: number
}

export interface AdminRoleTarget {
  database: string
  flags: string[]
}

export interface AdminRoleMessages {
  USAGE: string
  BAD_ADDRESS: string
  NOT_PROD: string
  NO_DATABASE: string
  QUERY_FAILED: string
  NONE: string
  NO_ACCOUNT: string
  UNVERIFIED: string
  HELD: string
  NOT_HELD: string
  GRANT: string
  REVOKE: string
  DRY_RUN: string
  APPLIED: string
  NOT_APPLIED: string
  VERIFIED: string
  NOT_VERIFIED: string
}

export interface AdminRoleConfigDatabase {
  database_name?: string
}

export interface AdminRoleConfig {
  d1_databases?: AdminRoleConfigDatabase[]
  env?: Record<string, AdminRoleConfig | undefined>
}

export interface AdminRoleResult {
  results?: AdminRoleAccount[]
  success?: boolean
}

import type { AdminRoleAccount, AdminRoleCommands } from '#api/types/interfaces/admin-role'

export type AdminRoleCommand = AdminRoleCommands[keyof AdminRoleCommands]

export type AdminRoleQuery = (sql: string) => Promise<AdminRoleAccount[]>

export type AdminRolePrint = (line: string) => void

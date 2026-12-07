import type {
  AdminRoleCommands,
  AdminRoleMessages,
} from '#api/types/interfaces/admin-role'

export const ADMIN_ROLE_COMMANDS: AdminRoleCommands = {
  LIST: 'list',
  GRANT: 'grant',
  REVOKE: 'revoke',
}

export const ADMIN_ROLE_APPLY_FLAG: string = '--apply'

export const ADMIN_ROLE_PROD_FLAG: string = '--prod'

export const ADMIN_ROLE_FLAG_PREFIX: string = '--'

export const ADMIN_ROLE_ADDRESS: RegExp = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/

export const ADMIN_ROLE_ADDRESS_MAX: number = 254

export const ADMIN_ROLE_CONFIG: string = 'wrangler.dashboard.jsonc'

export const ADMIN_ROLE_LOCAL_ENVIRONMENT: string = 'local'

export const ADMIN_ROLE_LOCAL_FLAGS: string[] = ['--local', '--env', ADMIN_ROLE_LOCAL_ENVIRONMENT]

export const ADMIN_ROLE_PROD_FLAGS: string[] = ['--remote']

export const ADMIN_ROLE_EXECUTE: string[] = ['d1', 'execute']

export const ADMIN_ROLE_CONFIG_FLAG: string = '-c'

export const ADMIN_ROLE_OUTPUT_FLAGS: string[] = ['--json', '--command']

export const ADMIN_ROLE_TRAILING_COMMA: RegExp = /,(\s*[}\]])/g

export const ADMIN_ROLE_COLUMNS: string = 'email, name, email_verified AS verified, admin'

export const ADMIN_ROLE_LIST_SQL: string = `SELECT ${ADMIN_ROLE_COLUMNS} FROM auth_users WHERE admin = 1 ORDER BY email`

export const ADMIN_ROLE_EMAIL_WIDTH: number = 40

export const ADMIN_ROLE_MESSAGES: AdminRoleMessages = {
  USAGE:
    'Usage: bun run admin:role list | grant <address> | revoke <address>, in apps/api, for the local database. bun run admin:role:prod does the same on the production database. Nothing is written without --apply.',
  BAD_ADDRESS: 'That is not an email address this command takes.',
  NOT_PROD:
    'The production database is reached with the prod values of envless and no others. Run this through bun run admin:role:prod in apps/api.',
  NO_DATABASE: 'The Worker config names no database for this run.',
  QUERY_FAILED: 'The database could not be asked. Nothing was changed.',
  NONE: 'No account holds the admin flag.',
  NO_ACCOUNT:
    'No account has this address. The person signs in to the product once, with this address, and then the flag can be granted.',
  UNVERIFIED: 'This account has no verified email address, so it cannot be an admin.',
  HELD: 'already an admin',
  NOT_HELD: 'not an admin: any admin session left for this address is deleted',
  GRANT: 'not an admin -> admin',
  REVOKE: 'admin -> not an admin, and its admin sessions are deleted',
  DRY_RUN: 'DRY RUN: nothing was written. Pass --apply to write.',
  APPLIED: 'APPLIED',
  NOT_APPLIED: 'NOT APPLIED: the account does not read back as expected.',
  VERIFIED: 'verified',
  NOT_VERIFIED: 'UNVERIFIED',
}

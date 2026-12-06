import type { AdminEnv } from '#api/types/interfaces/admin'
import type { AdminWorldAddresses, AdminWorldMails } from '#api/types/interfaces/admin-world'

export const ADMIN_WORLD_MAILS: AdminWorldMails = {
  ON: 'on',
  OFF: 'off',
  FAILING: 'failing',
}

export const ADMIN_WORLD: AdminWorldAddresses = {
  PANEL: 'https://adm.example.test',
  API: 'https://api-adm.example.test',
  LOCAL_PANEL: 'http://localhost:3333',
  LOCAL_API: 'http://localhost:4444',
  ADA: 'ada@example.test',
  GRACE: 'grace@example.test',
  EVE: 'eve@elsewhere.test',
}

export const ADMIN_WORLD_KEY_ID: string = 'team-key'

export const ADMIN_WORLD_TOKEN_EMAIL: string = 'someone@example.test'

export const ADMIN_WORLD_TOKEN_LIFE: string = '5m'

export const ADMIN_WORLD_KEY_USE: string = 'sig'

export const ADMIN_WORLD_HOSTED: AdminEnv = {
  ADMIN_APP_URL: ADMIN_WORLD.PANEL,
  ADMIN_API_URL: ADMIN_WORLD.API,
  ADMIN_AUTH_SECRET: 'an-admin-secret-that-is-long-enough-for-tests-0123456789',
}

export const ADMIN_WORLD_ADMINS: string[] = [ADMIN_WORLD.ADA, ADMIN_WORLD.GRACE]

export const ADMIN_WORLD_ACCOUNT_SQL: string =
  'INSERT INTO auth_users (id, name, email, email_verified, created_at, updated_at, admin) VALUES (?1, ?2, ?3, ?4, ?5, ?5, ?6)'

export const ADMIN_WORLD_FLAG_SQL: string = 'UPDATE auth_users SET admin = ?1 WHERE email = ?2'

export const ADMIN_WORLD_FORGET_SQL: string = 'DELETE FROM auth_users WHERE email = ?1'

export const ADMIN_WORLD_ACCOUNT_PREFIX: string = 'account-'

export const ADMIN_WORLD_LOCAL: AdminEnv = {
  ...ADMIN_WORLD_HOSTED,
  ADMIN_APP_URL: ADMIN_WORLD.LOCAL_PANEL,
  ADMIN_API_URL: ADMIN_WORLD.LOCAL_API,
}

export const ADMIN_WORLD_NETWORK: string = '203.0.113.'

export const ADMIN_WORLD_MAIL_REFUSAL: string = 'refused by the stand-in'

export const ADMIN_WORLD_COOKIE_GONE: RegExp = /max-age=0/i

export const ADMIN_WORLD_CODE: RegExp = /\b(\d{6})\b/

export const ADMIN_WORLD_COOKIE_JOIN: string = '; '

export const ADMIN_WORLD_COOKIE_END: string = ';'

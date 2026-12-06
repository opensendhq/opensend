import type { WorkerSecretFates } from '#api/types/interfaces/worker-secrets'
import type { WorkerSecretTable } from '#api/types/types/worker-secrets'

export const WORKER_SECRET_FATES: WorkerSecretFates = {
  REQUIRED: 'required',
  OPTIONAL: 'optional',
  NEVER: 'never',
}

export const WORKER_SECRETS: WorkerSecretTable = {
  AUTH_SECRET: WORKER_SECRET_FATES.REQUIRED,
  API_URL: WORKER_SECRET_FATES.REQUIRED,
  APP_URL: WORKER_SECRET_FATES.REQUIRED,
  COOKIE_DOMAIN: WORKER_SECRET_FATES.REQUIRED,
  GOOGLE_CLIENT_ID: WORKER_SECRET_FATES.OPTIONAL,
  GOOGLE_CLIENT_SECRET: WORKER_SECRET_FATES.OPTIONAL,
  GITHUB_CLIENT_ID: WORKER_SECRET_FATES.OPTIONAL,
  GITHUB_CLIENT_SECRET: WORKER_SECRET_FATES.OPTIONAL,
  OPEN_ROUTER_API_KEY: WORKER_SECRET_FATES.OPTIONAL,
  OPEN_ROUTER_API_URL: WORKER_SECRET_FATES.OPTIONAL,
  AI_CHAT_MODEL: WORKER_SECRET_FATES.OPTIONAL,
  POLAR_ACCESS_TOKEN: WORKER_SECRET_FATES.OPTIONAL,
  POLAR_SERVER: WORKER_SECRET_FATES.OPTIONAL,
  POLAR_WEBHOOK_SECRET: WORKER_SECRET_FATES.OPTIONAL,
  POLAR_PRO_PRODUCT_ID: WORKER_SECRET_FATES.OPTIONAL,
  POLAR_BUSINESS_PRODUCT_ID: WORKER_SECRET_FATES.OPTIONAL,
  POLAR_PRO_YEARLY_PRODUCT_ID: WORKER_SECRET_FATES.OPTIONAL,
  POLAR_BUSINESS_YEARLY_PRODUCT_ID: WORKER_SECRET_FATES.OPTIONAL,
  NEXTMAIL_API_KEY: WORKER_SECRET_FATES.OPTIONAL,
  NEXTMAIL_API_URL: WORKER_SECRET_FATES.OPTIONAL,
  PLATFORM_TENANCY: WORKER_SECRET_FATES.OPTIONAL,
  MAIL_FROM: WORKER_SECRET_FATES.OPTIONAL,
  SUPPORT_EMAIL: WORKER_SECRET_FATES.OPTIONAL,
  TURNSTILE_SITE_KEY: WORKER_SECRET_FATES.OPTIONAL,
  TURNSTILE_SECRET_KEY: WORKER_SECRET_FATES.OPTIONAL,
  AUTH_DEV_CODES: WORKER_SECRET_FATES.NEVER,
  DASHBOARD_DEMO: WORKER_SECRET_FATES.NEVER,
  SELF_HOSTED: WORKER_SECRET_FATES.NEVER,
  AUTH_PASSWORDS: WORKER_SECRET_FATES.NEVER,
  AUTH_SIGN_UPS: WORKER_SECRET_FATES.NEVER,
  PLAN_LIMITS: WORKER_SECRET_FATES.NEVER,
}

export const WORKER_SECRETS_PUSH_FLAG: string = '--push'

export const WORKER_SECRETS_WRANGLER: string = 'node_modules/.bin/wrangler'

export const WORKER_SECRETS_COMMAND: string[] = ['secret', 'bulk', '-c', 'wrangler.dashboard.jsonc']

export const WORKER_SECRETS_CONFIG: string[] = ['-c', 'wrangler.dashboard.jsonc']

export const WORKER_SECRETS_LIST_COMMAND: string[] = [
  'secret',
  'list',
  '--format',
  'json',
  '-c',
  'wrangler.dashboard.jsonc',
]

export const WORKER_SECRETS_DELETE_COMMAND: string[] = ['secret', 'delete']

export const WORKER_SECRETS_BUN_NODE_SHIM: RegExp = /\/bun-node-[0-9a-f]*\/*$/

export const WORKER_SECRETS_ENVIRONMENT_VARIABLE: string = 'ENVLESS_ENVIRONMENT'

export const WORKER_SECRETS_ENVIRONMENT: string = 'prod'

export const WORKER_SECRETS_USAGE: string =
  'Usage: bun run secrets:push, at the root or in apps/api, which makes the Worker hold the prod values of envless.'

export const WORKER_SECRETS_WRONG_ENVIRONMENT: string =
  'The Worker takes the prod values of envless and no others. Run this through bun run secrets:push, at the root or in apps/api.'

export const WORKER_SECRETS_MISSING: string =
  'These values are empty in the prod environment of envless, and the Worker cannot run without them:'

export const WORKER_SECRETS_PUSHED: string = 'Sent to the Worker:'

export const WORKER_SECRETS_LEFT_EMPTY: string = 'Empty in envless, so not sent:'

export const WORKER_SECRETS_REMOVED: string =
  'Removed from the Worker, because envless holds no value for them or they never belong on it:'

export const WORKER_SECRETS_UNLISTED: string =
  'On the Worker but not in WORKER_SECRETS, so left alone. Remove one with wrangler secret delete <name> -c wrangler.dashboard.jsonc in apps/api:'

export const WORKER_SECRETS_LIST_FAILED: string =
  'Could not read which secrets the Worker holds, so nothing was removed from it.'

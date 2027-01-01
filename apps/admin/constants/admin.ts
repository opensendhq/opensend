import type {
  AdminNavGroups,
  AdminNavIds,
  AdminSessionState,
  AdminSignInSteps,
} from '@/types/interfaces/admin'
import type { AdminHeaders, AdminKeyedMessages } from '@/types/types/admin'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'

export const ADMIN_API_ORIGIN: string = String(
  import.meta.env.VITE_PUBLIC_ADMIN_BACKEND_URL ?? '',
)

export const adminBrandPictures = (appUrl: string): string =>
  URL.canParse(appUrl) ? new URL('.', new URL(APP_PATHS.BRAND_LOGO, appUrl)).href : ''

export const ADMIN_BRAND_PICTURES: string = adminBrandPictures(
  String(import.meta.env.VITE_PUBLIC_APP_URL ?? ''),
)

export const ADMIN_SESSION_QUERY: string[] = ['admin', 'session']

export const ADMIN_POLL_MS: number = 15_000

export const ADMIN_SLOW_POLL_MS: number = 60_000

export const ADMIN_OPTIONS_QUERY: string[] = ['admin', 'sign-in-options']

export const ADMIN_SIGNED_OUT_STATE: AdminSessionState = { admin: null }

export const ADMIN_JSON_HEADERS: AdminHeaders = { 'content-type': 'application/json' }

export const ADMIN_SIGN_IN_STEPS: AdminSignInSteps = {
  EMAIL: 'email',
  CODE: 'code',
}

export const ADMIN_NAV_IDS: AdminNavIds = {
  OVERVIEW: 'overview',
  USERS: 'users',
  WORKSPACES: 'workspaces',
  DOMAINS: 'domains',
  SENDS: 'sends',
  SYSTEM_MAILS: 'system-mails',
  VISITS: 'visits',
}

export const ADMIN_NAV_GROUPS: AdminNavGroups = {
  MAIN: 'main',
  ACCOUNTS: 'accounts',
  ACTIVITY: 'activity',
}

export const ADMIN_SIGN_OUT_ACTION: string = 'sign-out'

export const ADMIN_NOT_FOUND_STATUS: number = 404

export const ADMIN_STATE_PAGE_CLASS: string =
  'bg-background text-foreground grid min-h-svh w-full place-items-center p-6'

export const ADMIN_KEYED_MESSAGES: AdminKeyedMessages = {
  'errors.admin.accessRequired': m['errors.admin.accessRequired'],
  'errors.admin.accessUnavailable': m['errors.admin.accessUnavailable'],
  'errors.admin.unavailable': m['errors.admin.unavailable'],
  'errors.admin.originRefused': m['errors.admin.originRefused'],
  'errors.admin.notFound': m['errors.admin.notFound'],
  'errors.admin.signedOut': m['errors.admin.signedOut'],
  'errors.admin.signInOff': m['errors.admin.signInOff'],
  'errors.admin.badRequest': m['errors.admin.badRequest'],
  'errors.admin.tooManyAttempts': m['errors.admin.tooManyAttempts'],
  'errors.admin.codeRefused': m['errors.admin.codeRefused'],
  'errors.admin.mailOff': m['errors.admin.mailOff'],
  'errors.admin.failed': m['errors.admin.failed'],
  'errors.admin.missing': m['errors.admin.missing'],
  'errors.admin.conflict': m['errors.admin.conflict'],
  'errors.admin.taken': m['errors.admin.taken'],
  'errors.admin.ownerTwoFactor': m['errors.admin.ownerTwoFactor'],
  'errors.admin.billingUnreachable': m['errors.admin.billingUnreachable'],
}

export const ADMIN_CONTENT_POLICY_FIXED: string[] = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "manifest-src 'self'",
  "form-action 'self'",
  "base-uri 'none'",
  "object-src 'none'",
]

export const ADMIN_CONTENT_POLICY_JOIN: string = '; '

export const ADMIN_CONTENT_POLICY_IMAGES: string = "img-src 'self' data: blob:"

export const adminContentPolicy = (apiOrigin: string, brandPictures: string): string =>
  [
    ...ADMIN_CONTENT_POLICY_FIXED,
    brandPictures ? `${ADMIN_CONTENT_POLICY_IMAGES} ${brandPictures}` : ADMIN_CONTENT_POLICY_IMAGES,
    `connect-src 'self' ${new URL(apiOrigin).origin}`,
  ].join(ADMIN_CONTENT_POLICY_JOIN)

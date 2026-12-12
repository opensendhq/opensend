import { ADMIN_API_PATHS } from '#api/constants/admin-api-paths'
import { ADMIN_ACCESS, ADMIN_ERROR_CODES } from '#api/constants/admin-contract'
import { PRODUCT_SLUG } from '#api/constants/product-config'
import { ERROR_TYPES } from '#api/constants/rest'
import type {
  AdminAuthFields,
  AdminCodeThrottles,
  AdminErrorDetail,
  AdminLogEvents,
  AdminMethods,
} from '#api/types/interfaces/admin'
import type {
  AdminDevCodeBody,
  AdminDoneBody,
  AdminHealthBody,
  AdminSignInOptions,
} from '#api/types/interfaces/admin-contract'
import type { AdminCookieAttributes } from '#api/types/types/admin'
import type { AdminErrorCode } from '#api/types/types/admin-contract'
import type { ContentfulStatusCode } from 'hono/utils/http-status'

export const ADMIN_WORKER_NAME: string = `${PRODUCT_SLUG}-api-admin`

export const ADMIN_LOG_SCOPE: string = 'admin'

export const ADMIN_LOG_EVENTS: AdminLogEvents = {
  ACCESS_REFUSED: 'access_refused',
  ACCESS_UNAVAILABLE: 'access_unavailable',
  MISCONFIGURED: 'misconfigured',
  ORIGIN_REFUSED: 'origin_refused',
  HANDLER_THREW: 'handler_threw',
  CODE_NOT_ADMIN: 'sign_in_code_refused_not_admin',
  CODE_CAPPED: 'sign_in_code_capped',
  CODE_UNSENT: 'sign_in_code_unsent',
  CODE_UNMADE: 'sign_in_code_unmade',
  GUESS_CAPPED: 'sign_in_guess_capped',
  CODE_LOCAL: 'sign_in_code_for_local_development',
  USER_NOT_ADMIN: 'user_refused_not_admin',
  SESSION_NOT_ADMIN: 'session_refused_not_admin',
  SIGNED_IN: 'signed_in',
}

export const ADMIN_METHODS: AdminMethods = {
  GET: 'GET',
  HEAD: 'HEAD',
  POST: 'POST',
  OPTIONS: 'OPTIONS',
}

export const ADMIN_SAFE_METHODS: readonly string[] = [
  ADMIN_METHODS.GET,
  ADMIN_METHODS.HEAD,
  ADMIN_METHODS.OPTIONS,
]

export const ADMIN_CORS_ALLOW_METHODS: string[] = [
  ADMIN_METHODS.GET,
  ADMIN_METHODS.POST,
  ADMIN_METHODS.OPTIONS,
]

export const ADMIN_CORS_ALLOW_HEADERS: string[] = [
  'Content-Type',
  ADMIN_ACCESS.REQUESTED_WITH_HEADER,
]

export const ADMIN_CORS_EXPOSE_HEADERS: string[] = [ADMIN_ACCESS.MARK_HEADER]

export const ADMIN_CORS_MAX_AGE_SECONDS: number = 600

export const ADMIN_FETCH_SITE_HEADER: string = 'sec-fetch-site'

export const ADMIN_FOREIGN_FETCH_SITE: string = 'cross-site'

export const ADMIN_SECURE_PROTOCOL: string = 'https:'

export const ADMIN_TRANSPORT_SECURITY_HEADER: string = 'Strict-Transport-Security'

export const ADMIN_TRANSPORT_SECURITY: string = 'max-age=31536000; includeSubDomains'

export const ADMIN_SECURITY_HEADERS: Readonly<Record<string, string>> = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'Cross-Origin-Resource-Policy': 'same-site',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
}

export const ADMIN_HEALTH_BODY: AdminHealthBody = { status: 'ok' }

export const ADMIN_DONE_BODY: AdminDoneBody = { success: true }

export const ADMIN_NO_DEV_CODE: AdminDevCodeBody = { code: null }

export const ADMIN_SIGN_IN_OFF: AdminSignInOptions = { signIn: false, devCodes: false }

export const ADMIN_ERROR_DETAILS: Record<AdminErrorCode, AdminErrorDetail> = {
  [ADMIN_ERROR_CODES.ADMIN_ACCESS_REQUIRED]: {
    status: 403,
    type: ERROR_TYPES.PERMISSION_ERROR,
    message:
      'This request did not come through Cloudflare Access. Reload the admin panel to sign in again.',
    messageKey: 'errors.admin.accessRequired',
  },
  [ADMIN_ERROR_CODES.ADMIN_ACCESS_UNAVAILABLE]: {
    status: 503,
    type: ERROR_TYPES.API_ERROR,
    message: 'Cloudflare Access could not be checked right now. Try again in a minute.',
    messageKey: 'errors.admin.accessUnavailable',
  },
  [ADMIN_ERROR_CODES.ADMIN_UNAVAILABLE]: {
    status: 503,
    type: ERROR_TYPES.API_ERROR,
    message: 'The admin API is not set up yet: it does not know the address of its panel.',
    messageKey: 'errors.admin.unavailable',
  },
  [ADMIN_ERROR_CODES.ADMIN_ORIGIN_REFUSED]: {
    status: 403,
    type: ERROR_TYPES.PERMISSION_ERROR,
    message: 'This request did not come from the admin panel.',
    messageKey: 'errors.admin.originRefused',
  },
  [ADMIN_ERROR_CODES.ADMIN_NOT_FOUND]: {
    status: 404,
    type: ERROR_TYPES.NOT_FOUND_ERROR,
    message: 'There is nothing at this address.',
    messageKey: 'errors.admin.notFound',
  },
  [ADMIN_ERROR_CODES.ADMIN_SIGNED_OUT]: {
    status: 401,
    type: ERROR_TYPES.AUTHENTICATION_ERROR,
    message: 'Sign in to the admin panel.',
    messageKey: 'errors.admin.signedOut',
  },
  [ADMIN_ERROR_CODES.ADMIN_SIGN_IN_OFF]: {
    status: 503,
    type: ERROR_TYPES.API_ERROR,
    message: 'Signing in to the admin panel is not set up yet.',
    messageKey: 'errors.admin.signInOff',
  },
  [ADMIN_ERROR_CODES.ADMIN_BAD_REQUEST]: {
    status: 400,
    type: ERROR_TYPES.INVALID_REQUEST_ERROR,
    message: 'The request was not understood.',
    messageKey: 'errors.admin.badRequest',
  },
  [ADMIN_ERROR_CODES.ADMIN_TOO_MANY_ATTEMPTS]: {
    status: 429,
    type: ERROR_TYPES.RATE_LIMIT_ERROR,
    message: 'Too many attempts. Wait a few minutes and try again.',
    messageKey: 'errors.admin.tooManyAttempts',
  },
  [ADMIN_ERROR_CODES.ADMIN_CODE_REFUSED]: {
    status: 400,
    type: ERROR_TYPES.INVALID_REQUEST_ERROR,
    message: 'That code did not work. Ask for a new one and try again.',
    messageKey: 'errors.admin.codeRefused',
  },
  [ADMIN_ERROR_CODES.ADMIN_MAIL_OFF]: {
    status: 503,
    type: ERROR_TYPES.API_ERROR,
    message: 'Codes cannot be sent yet, because no mail service is connected.',
    messageKey: 'errors.admin.mailOff',
  },
  [ADMIN_ERROR_CODES.ADMIN_FAILED]: {
    status: 500,
    type: ERROR_TYPES.API_ERROR,
    message: 'Something went wrong. Try again.',
    messageKey: 'errors.admin.failed',
  },
  [ADMIN_ERROR_CODES.ADMIN_MISSING]: {
    status: 404,
    type: ERROR_TYPES.NOT_FOUND_ERROR,
    message: 'Nothing has this id. It may have been removed.',
    messageKey: 'errors.admin.missing',
  },
  [ADMIN_ERROR_CODES.ADMIN_CONFLICT]: {
    status: 409,
    type: ERROR_TYPES.CONFLICT_ERROR,
    message: 'This changed since you opened it. Reload it and make your change again.',
    messageKey: 'errors.admin.conflict',
  },
  [ADMIN_ERROR_CODES.ADMIN_TAKEN]: {
    status: 409,
    type: ERROR_TYPES.CONFLICT_ERROR,
    message: 'Another account signs in with this address.',
    messageKey: 'errors.admin.taken',
  },
  [ADMIN_ERROR_CODES.ADMIN_OWNER_TWO_FACTOR]: {
    status: 409,
    type: ERROR_TYPES.CONFLICT_ERROR,
    message:
      'The owner of this workspace has not turned on two-factor authentication, so the workspace cannot require it yet.',
    messageKey: 'errors.admin.ownerTwoFactor',
  },
}

export const ADMIN_COOKIE_PREFIX: string = `${PRODUCT_SLUG}-admin`

export const ADMIN_COOKIE_ATTRIBUTES: AdminCookieAttributes = { sameSite: 'strict', httpOnly: true }

export const ADMIN_SESSION_SECONDS: number = 12 * 60 * 60

export const ADMIN_SESSION_REFRESH_SECONDS: number = 60 * 60

export const ADMIN_EMAIL_AT: string = '@'

export const ADMIN_AUTH_BODY_MAX_BYTES: number = 4096

export const ADMIN_AUTH_FIELD_MAX: number = 320

export const ADMIN_AUTH_FIELDS: AdminAuthFields = {
  EMAIL: 'email',
  CODE: 'otp',
  TYPE: 'type',
}

export const ADMIN_CODE_TYPE: string = 'sign-in'

export const ADMIN_NOT_ADMIN_SIGNAL: string = 'admin_not_admin'

export const ADMIN_CODE_ANSWER_FLOOR_MS: number = 500

export const ADMIN_CODE_IDENTIFIER_PREFIX: string = `${ADMIN_CODE_TYPE}-otp-`

export const ADMIN_FORWARD_HEADER: string = 'x-admin-forward'

export const ADMIN_CODE_MODEL: string = 'verification'

export const ADMIN_ROW_ID_FIELD: string = 'id'

export const ADMIN_DAILY_THROTTLE: string = 'day-'

export const ADMIN_DAILY_THROTTLES_LIKE: string = `${ADMIN_DAILY_THROTTLE}%`

export const ADMIN_GUESS_THROTTLES: AdminCodeThrottles = {
  NETWORK: 'guess-network',
  EMAIL: 'guess-email',
  EMAIL_DAY: `${ADMIN_DAILY_THROTTLE}guess-email`,
}

export const ADMIN_GUESSES_PER_ADDRESS: number = 10

export const ADMIN_GUESSES_PER_NETWORK: number = 30

export const ADMIN_GUESSES_PER_ADDRESS_PER_DAY: number = 30

export const ADMIN_CODE_THROTTLES: AdminCodeThrottles = {
  NETWORK: 'code-network',
  EMAIL: 'code-email',
  EMAIL_DAY: `${ADMIN_DAILY_THROTTLE}code-email`,
}

export const ADMIN_CODES_PER_ADDRESS_PER_DAY: number = 20

export const ADMIN_THROTTLE_KEPT_WINDOWS: number = 2

export const ADMIN_NETWORK_UNKNOWN: string = 'unknown'

export const ADMIN_IPV4_SEPARATOR: string = '.'

export const ADMIN_IPV4_OCTETS: number = 4

export const ADMIN_IPV4_OCTET: RegExp = /^\d{1,3}$/

export const ADMIN_IPV4_OCTET_SPAN: number = 256

export const ADMIN_IPV6_SEPARATOR: string = ':'

export const ADMIN_IPV6_GAP: string = '::'

export const ADMIN_IPV6_HALVES: number = 2

export const ADMIN_IPV6_GROUPS: number = 8

export const ADMIN_IPV6_GROUP: RegExp = /^[0-9a-f]{1,4}$/

export const ADMIN_IPV6_GROUP_SPAN: number = 65536

export const ADMIN_IPV6_HEX: number = 16

export const ADMIN_IPV6_MAPPED_PREFIX: number[] = [0, 0, 0, 0, 0, 0xffff]

export const ADMIN_IPV6_NETWORK_GROUPS: number = 4

export const ADMIN_IPV6_NETWORK_SUFFIX: string = '::/64'

export const ADMIN_AUTH_SEND_PATH: string = ADMIN_API_PATHS.AUTH_SEND_CODE.slice(
  ADMIN_API_PATHS.AUTH.length,
)

export const ADMIN_AUTH_VERIFY_PATH: string = ADMIN_API_PATHS.AUTH_SIGN_IN_CODE.slice(
  ADMIN_API_PATHS.AUTH.length,
)

export const ADMIN_DEV_CODE_EMAIL_PARAM: string = 'email'

export const ADMIN_DEV_CODE_MISSING_STATUS: ContentfulStatusCode = 404

export const ADMIN_RATE_LIMITED_STATUS: number = 429

export const ADMIN_SERVER_ERROR_STATUS: number = 500

export const ADMIN_FOUND_STATUS: number = 302

export const ADMIN_PREFLIGHT_STATUS: number = 204

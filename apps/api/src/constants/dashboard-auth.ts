import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_AUTH_PROVIDER_IDS } from '#api/constants/dashboard-sets'
import { fillPath } from '#api/constants/paths'
import { PRODUCT_SLUG } from '#api/constants/product-config'
import type { DashboardCodeAsked, DashboardInstanceProblems } from '#api/types/interfaces/dashboard'
import type { DashboardUserSource } from '#api/types/interfaces/dashboard-two-factor'

export const DASHBOARD_AUTH_MODELS: readonly string[] = [
  'user',
  'session',
  'account',
  'verification',
  'rateLimit',
]

export const DASHBOARD_CODE_MINUTES: number = 10

export const DASHBOARD_AUTH_MESSAGES: Record<string, string> = {
  email_unverified: 'That account has no verified email address, so it cannot be used to sign in.',
  too_many_codes: 'Too many codes were asked for this address. Wait a few minutes and try again.',
  mail_off: 'Email codes cannot be sent yet, because no mail service is connected.',
  mail_failed: 'The code could not be sent. Try again in a moment.',
  sign_ups_closed: 'This server is not open to new accounts. Ask its owner for an invitation.',
  too_many_attempts: 'Too many sign-in attempts for this address. Wait a few minutes and try again.',
  invitation_gone: 'This invitation link no longer works. Ask whoever invited you for a new one.',
  invitation_expired: 'This invitation has expired. Ask whoever invited you to send it again.',
  account_exists: 'This address already has an account. Sign in, then join the workspace.',
  password_weak: 'That password does not meet the rules.',
  bot_check_failed: 'The check that you are a person did not pass. Try again.',
  two_factor_needed: 'Enter the code from your authenticator app to finish signing in.',
  two_factor_expired: 'That sign-in took too long. Start again.',
  two_factor_code_wrong: 'That code is not right. Check the app and the time on your phone, then try again.',
  two_factor_on: 'Two-factor authentication is already on for this account.',
  two_factor_off: 'Two-factor authentication is not on for this account.',
  two_factor_setup_gone: 'That setup was not started or has expired. Start it again.',
  sign_in_stale: 'Sign in again to set up two-factor authentication. It can only be set up shortly after you sign in.',
  way_not_offered: 'That way of signing in is not offered here.',
}

export const DASHBOARD_SESSION_TOKEN_SUFFIX: string = 'session_token'

export const DASHBOARD_SIGNED_IN_COOKIE: string = `${PRODUCT_SLUG}_signed_in`

export const DASHBOARD_SIGNED_IN_VALUE: string = '1'

export const DASHBOARD_COOKIE_HTTP_ONLY: RegExp = /^httponly$/i

export const DASHBOARD_COOKIE_DOMAIN_ATTRIBUTE: RegExp = /^domain=/i

export const DASHBOARD_COOKIE_EXPIRED: RegExp = /^max-age=0$/i

export const DASHBOARD_COOKIE_LIFETIME: RegExp = /^(max-age|expires)=/i

export const DASHBOARD_COOKIE_GONE: string = 'Max-Age=0'

export const DASHBOARD_COOKIE_DOMAIN_NAME: RegExp = /^\.?(?=.*[a-z])[a-z0-9-]+(\.[a-z0-9-]+)+$/i

export const DASHBOARD_BOT_CHECK_ORIGIN: string = 'https://challenges.cloudflare.com'

export const DASHBOARD_BOT_CHECK_HEADER: string = 'x-bot-check'

export const DASHBOARD_BOT_CHECK_TOKEN_MAX: number = 2048

export const DASHBOARD_BOT_CHECK_TIMEOUT_MS: number = 5000

export const DASHBOARD_BOT_CHECK_LOG_SCOPE: string = 'dashboard-bot-check'

export const DASHBOARD_INSTANCE_PROBLEMS: DashboardInstanceProblems = {
  signInOff: 'Signing in is off on this server: it has no secret or no address.',
  noPassword: 'A new account needs a password.',
  email: (value) => `"${value}" is not an email address.`,
  taken: (email) => `${email} already has an account here.`,
  unknown: (email) => `${email} has no account here.`,
  tooLong: (max) => `The password must be at most ${max} characters.`,
  rule: (label) => `The password needs: ${label.toLowerCase()}.`,
}

export const DASHBOARD_PASSWORD_THROTTLE: string = 'password'

export const DASHBOARD_PASSWORD_NETWORK_THROTTLE: string = 'password-network'

export const DASHBOARD_PASSWORD_ATTEMPTS: number = 10

export const DASHBOARD_PASSWORD_NETWORK_ATTEMPTS: number = 30

export const DASHBOARD_PASSWORD_ACCOUNT_THROTTLE: string = 'password-account'

export const DASHBOARD_PASSWORD_ACCOUNT_ATTEMPTS: number = 100

export const DASHBOARD_PASSWORD_SET_THROTTLE: string = 'password-set'

export const DASHBOARD_KNOWN_NETWORK_MARK: string = 'known-network'

export const DASHBOARD_KNOWN_NETWORK_MS: number = 365 * 86_400_000

export const DASHBOARD_PASSWORD_SUBJECT_SPLIT: string = '|'

export const DASHBOARD_AUTH_PASSWORD_PATH: string = API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD.slice(
  API_PATHS.DASHBOARD_AUTH.length,
)

export const DASHBOARD_CREDENTIAL_PROVIDER: string = 'credential'

export const DASHBOARD_CODE_ASKED: DashboardCodeAsked = { success: true }

export const DASHBOARD_AUTH_CHANGE_PASSWORD_PATH: string =
  API_PATHS.DASHBOARD_AUTH_CHANGE_PASSWORD.slice(API_PATHS.DASHBOARD_AUTH.length)

export const DASHBOARD_NEW_PASSWORD_FIELD: string = 'newPassword'

export const DASHBOARD_INVITATION_TOKEN_SPLIT: string = '.'

export const DASHBOARD_INVITATION_TOKEN_PARTS: number = 3

export const DASHBOARD_INVITATION_TOKEN_PARAM: string = 'token'

export const DASHBOARD_INVITATION_TOKEN_MAX: number = 512

export const DASHBOARD_PASSWORD_INPUT_MAX: number = 1024

export const DASHBOARD_INVITATION_STATUS: Record<string, number> = {
  invitation_gone: 404,
  invitation_expired: 410,
  account_exists: 409,
  password_weak: 422,
}

export const DASHBOARD_INVITATION_CREATED: number = 201

export const DASHBOARD_INVITATION_MAIL_WINDOW_MS: number = 86_400_000

export const DASHBOARD_INVITATION_MAILS_PER_WORKSPACE: number = 20

export const DASHBOARD_INVITATION_MAILS_PER_ADDRESS: number = 3

export const DASHBOARD_INVITATION_WORKSPACE_THROTTLE: string = 'invitation-workspace'

export const DASHBOARD_INVITATION_ADDRESS_THROTTLE: string = 'invitation-address'

export const DASHBOARD_INVITATION_WORKSPACE_BUSY: string = `A workspace can send ${DASHBOARD_INVITATION_MAILS_PER_WORKSPACE} invitation emails a day, and this one has sent them all today. Try again tomorrow.`

export const DASHBOARD_INVITATION_ADDRESS_BUSY: string = `An address can be sent ${DASHBOARD_INVITATION_MAILS_PER_ADDRESS} invitation emails a day, and this one has had them all today. Try again tomorrow.`

export const dashboardInvitationSigned = (
  workspaceId: string,
  memberId: string,
  email: string,
  invitedAt: number,
): string => ['invitation', workspaceId, memberId, email, String(invitedAt)].join('\n')

export const DASHBOARD_PASSWORD_RATE_MAX: number = 5

export const DASHBOARD_AUTH_SEND_PATH: string = API_PATHS.DASHBOARD_AUTH_SEND_CODE.slice(
  API_PATHS.DASHBOARD_AUTH.length,
)

export const DASHBOARD_AUTH_VERIFY_PATH: string = API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE.slice(
  API_PATHS.DASHBOARD_AUTH.length,
)

export const DASHBOARD_AUTH_HTTP_METHODS: string[] = ['GET', 'POST']

export const dashboardHomeName = (name: string): string => `${name}'s workspace`

export const DASHBOARD_AUTH_CALLBACK_PREFIX: string = fillPath(API_PATHS.DASHBOARD_AUTH_CALLBACK, {
  provider: '',
})

export const DASHBOARD_STATE_COOKIE: string = `${PRODUCT_SLUG}.oauth_state`

export const DASHBOARD_STATE_SECONDS: number = 600

export const DASHBOARD_STATE_PARAM: string = 'state'

export const DASHBOARD_STATE_ERROR: string = 'state_mismatch'

export const DASHBOARD_ERROR_PARAM: string = 'error'

export const DASHBOARD_COOKIE_HEADER: string = 'cookie'

export const DASHBOARD_SET_COOKIE_HEADER: string = 'set-cookie'

export const DASHBOARD_LOCATION_HEADER: string = 'location'

export const DASHBOARD_COOKIE_SPLIT: RegExp = /;\s*/

export const DASHBOARD_COOKIE_SIGN_SPLIT: string = '.'

export const DASHBOARD_FOUND: number = 302

export const DASHBOARD_FORBIDDEN: number = 403

export const DASHBOARD_BAD_GATEWAY: number = 502

export const DASHBOARD_AUTH_SOCIAL_PATH: string = API_PATHS.DASHBOARD_AUTH_SOCIAL.slice(
  API_PATHS.DASHBOARD_AUTH.length,
)

export const DASHBOARD_AUTH_RETURN_PATH: string = DASHBOARD_AUTH_CALLBACK_PREFIX.slice(
  API_PATHS.DASHBOARD_AUTH.length,
)

export const DASHBOARD_AUTH_SIGN_OUT_OTHERS_PATH: string =
  API_PATHS.DASHBOARD_AUTH_SIGN_OUT_OTHERS.slice(API_PATHS.DASHBOARD_AUTH.length)

export const DASHBOARD_AUTH_OPEN_PATHS: readonly string[] = [
  API_PATHS.DASHBOARD_AUTH_SEND_CODE,
  API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE,
  API_PATHS.DASHBOARD_AUTH_SOCIAL,
  fillPath(API_PATHS.DASHBOARD_AUTH_CALLBACK, { provider: DASHBOARD_AUTH_PROVIDER_IDS.GOOGLE }),
  fillPath(API_PATHS.DASHBOARD_AUTH_CALLBACK, { provider: DASHBOARD_AUTH_PROVIDER_IDS.GITHUB }),
  API_PATHS.DASHBOARD_AUTH_SESSION,
  API_PATHS.DASHBOARD_AUTH_ACCOUNTS,
  API_PATHS.DASHBOARD_AUTH_SIGN_OUT,
  API_PATHS.DASHBOARD_AUTH_SIGN_OUT_OTHERS,
  API_PATHS.DASHBOARD_AUTH_TWO_FACTOR,
  API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP,
  API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE,
  API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_VERIFY,
  API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_DISABLE,
  API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_BACKUP_CODES,
  API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_PROGRAMS,
]

export const DASHBOARD_AUTH_PASSWORD_PATHS: readonly string[] = [
  API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD,
  API_PATHS.DASHBOARD_AUTH_CHANGE_PASSWORD,
]

export const DASHBOARD_CODE_TYPE_FIELD: string = 'type'

export const DASHBOARD_CODE_TYPE: string = 'sign-in'

export const DASHBOARD_ID_TOKEN_FIELD: string = 'idToken'

export const DASHBOARD_USER_SOURCE: DashboardUserSource = { method: 'password-setup' }

export const DASHBOARD_ORIGIN_MESSAGE: string =
  'Signing in from a browser only works from the dashboard itself.'

export const DASHBOARD_STATE_COOKIE_FLAGS: string = 'HttpOnly; SameSite=Lax'

export const DASHBOARD_COOKIE_SECURE: string = '; Secure'

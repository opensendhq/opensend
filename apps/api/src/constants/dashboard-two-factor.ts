import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_ERROR_CODES, DASHBOARD_SCOPES } from '#api/constants/dashboard-sets'
import { PRODUCT_SLUG } from '#api/constants/product-config'
import type { DashboardRefusalDetail } from '#api/types/interfaces/dashboard'
import type {
  DashboardSecurityObjects,
  DashboardTwoFactorChecks,
  DashboardTwoFactorFields,
  DashboardTwoFactorStates,
  DashboardTwoFactorStatus,
} from '#api/types/interfaces/dashboard-two-factor'
import type { DashboardScope } from '#api/types/types/dashboard-sets'

export const DASHBOARD_TWO_FACTOR_STATES: DashboardTwoFactorStates = {
  SIGNED_OUT: 'signed_out',
  PENDING: 'pending',
  LAPSED: 'lapsed',
  SIGNED_IN: 'signed_in',
}

export const DASHBOARD_SECURITY_OBJECTS: DashboardSecurityObjects = {
  WORKSPACE_SECURITY: 'workspace_security',
}

export const DASHBOARD_TWO_FACTOR_FIELDS: DashboardTwoFactorFields = {
  ENABLED: 'twoFactorEnabled',
  VERIFIED_AT: 'twoFactorVerifiedAt',
}

export const DASHBOARD_TWO_FACTOR_SIGNED_OUT: DashboardTwoFactorStatus = {
  state: DASHBOARD_TWO_FACTOR_STATES.SIGNED_OUT,
  email: '',
  enabled: false,
  enabledAt: null,
  backupCodes: 0,
  fresh: false,
  required: [],
  programs: false,
}

export const DASHBOARD_TWO_FACTOR_CHECKS: DashboardTwoFactorChecks = {
  PASSED: 'passed',
  WRONG: 'wrong',
  BLOCKED: 'blocked',
}

export const DASHBOARD_PROGRAM_HOUR_MS: number = 3_600_000

export const dashboardProgramKeyName = (name: string): string => `${name}, for one hour`

export const DASHBOARD_TOTP_ALPHABET: string = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

export const DASHBOARD_TOTP_GROUP_BITS: number = 5

export const DASHBOARD_TOTP_GROUP_MASK: number = 31

export const DASHBOARD_TOTP_BYTE_BITS: number = 8

export const DASHBOARD_TOTP_BYTE_MASK: number = 255

export const DASHBOARD_TOTP_BYTE_SIZE: number = 256

export const DASHBOARD_TOTP_SECRET_BYTES: number = 20

export const DASHBOARD_TOTP_COUNTER_BYTES: number = 8

export const DASHBOARD_TOTP_DIGITS: number = 6

export const DASHBOARD_TOTP_MODULUS: number = 1_000_000

export const DASHBOARD_TOTP_PERIOD_SECONDS: number = 30

export const DASHBOARD_TOTP_PERIOD_MS: number = 30_000

export const DASHBOARD_TOTP_WINDOW: readonly number[] = [0, -1, 1]

export const DASHBOARD_TOTP_HMAC: HmacImportParams = { name: 'HMAC', hash: 'SHA-1' }

export const DASHBOARD_TOTP_OFFSET_MASK: number = 15

export const DASHBOARD_TOTP_SIGN_MASK: number = 127

export const DASHBOARD_TOTP_SHIFTS: readonly number[] = [24, 16, 8, 0]

export const DASHBOARD_TOTP_URI_SCHEME: string = 'otpauth://totp/'

export const DASHBOARD_TOTP_URI_ALGORITHM: string = 'SHA1'

export const DASHBOARD_TOTP_SHAPE: RegExp = /^\d{6}$/

export const DASHBOARD_TWO_FACTOR_BLANKS: RegExp = /[\s-]/g

export const DASHBOARD_BACKUP_CODE_ALPHABET: string = '0123456789abcdefghjkmnpqrstvwxyz'

export const DASHBOARD_BACKUP_CODE_COUNT: number = 10

export const DASHBOARD_BACKUP_CODE_LENGTH: number = 10

export const DASHBOARD_BACKUP_CODE_GROUP: number = 5

export const DASHBOARD_BACKUP_CODE_JOIN: string = '-'

export const DASHBOARD_BACKUP_CODE_ZERO: RegExp = /o/g

export const DASHBOARD_BACKUP_CODE_ONE: RegExp = /[il]/g

export const DASHBOARD_BACKUP_CODE_SHAPE: RegExp = /^[0-9a-hjkmnp-tv-z]{10}$/

export const DASHBOARD_BACKUP_CODE_PURPOSE: string = 'two-factor-backup'

export const DASHBOARD_TWO_FACTOR_CODE_MAX: number = 64

export const DASHBOARD_TWO_FACTOR_THROTTLE: string = 'two-factor'

export const DASHBOARD_TWO_FACTOR_DAY_THROTTLE: string = 'two-factor-day'

export const DASHBOARD_TWO_FACTOR_NETWORK_THROTTLE: string = 'two-factor-network'

export const DASHBOARD_TWO_FACTOR_NOTICE_THROTTLE: string = 'two-factor-notice'

export const DASHBOARD_TWO_FACTOR_STEP_CLAIM: string = 'two-factor-step'

export const DASHBOARD_TWO_FACTOR_ATTEMPTS: number = 5

export const DASHBOARD_TWO_FACTOR_DAY_ATTEMPTS: number = 20

export const DASHBOARD_TWO_FACTOR_NETWORK_ATTEMPTS: number = 30

export const DASHBOARD_TWO_FACTOR_PENDING_MS: number = 600_000

export const DASHBOARD_TWO_FACTOR_PENDING_SECONDS: number = 600

export const DASHBOARD_TWO_FACTOR_PENDING_MINUTES: number = 10

export const DASHBOARD_TWO_FACTOR_FRESH_MS: number = 900_000

export const DASHBOARD_TWO_FACTOR_FRESH_MINUTES: number = 15

export const DASHBOARD_TWO_FACTOR_SETUP_MS: number = 3_600_000

export const DASHBOARD_TWO_FACTOR_COOKIE: string = `${PRODUCT_SLUG}_two_factor`

export const DASHBOARD_TWO_FACTOR_PLUGIN: string = 'two-factor'

export const DASHBOARD_TWO_FACTOR_RATE_WINDOW_S: number = 60

export const DASHBOARD_TWO_FACTOR_RATE_MAX: number = 20

const authPath = (path: string): string => path.slice(API_PATHS.DASHBOARD_AUTH.length)

export const DASHBOARD_AUTH_SESSION_PATH: string = authPath(API_PATHS.DASHBOARD_AUTH_SESSION)

export const DASHBOARD_TWO_FACTOR_PATH: string = authPath(API_PATHS.DASHBOARD_AUTH_TWO_FACTOR)

export const DASHBOARD_TWO_FACTOR_STEP_PREFIX: string = `${DASHBOARD_TWO_FACTOR_PATH}/`

export const DASHBOARD_TWO_FACTOR_SETUP_PATH: string = authPath(
  API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_SETUP,
)

export const DASHBOARD_TWO_FACTOR_ENABLE_PATH: string = authPath(
  API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_ENABLE,
)

export const DASHBOARD_TWO_FACTOR_VERIFY_PATH: string = authPath(
  API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_VERIFY,
)

export const DASHBOARD_TWO_FACTOR_DISABLE_PATH: string = authPath(
  API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_DISABLE,
)

export const DASHBOARD_TWO_FACTOR_BACKUP_CODES_PATH: string = authPath(
  API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_BACKUP_CODES,
)

export const DASHBOARD_TWO_FACTOR_PROGRAMS_PATH: string = authPath(
  API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_PROGRAMS,
)

export const DASHBOARD_TWO_FACTOR_OPEN_PATHS: readonly string[] = [
  API_PATHS.DASHBOARD_AUTH_SIGN_OUT,
  API_PATHS.DASHBOARD_AUTH_SEND_CODE,
  API_PATHS.DASHBOARD_AUTH_SIGN_IN_CODE,
  API_PATHS.DASHBOARD_AUTH_SIGN_IN_PASSWORD,
  API_PATHS.DASHBOARD_AUTH_SOCIAL,
  API_PATHS.DASHBOARD_AUTH_TWO_FACTOR,
  API_PATHS.DASHBOARD_AUTH_TWO_FACTOR_VERIFY,
]

export const DASHBOARD_LOCKED_SCOPES: readonly DashboardScope[] = [DASHBOARD_SCOPES.ACCOUNT_READ]

export const DASHBOARD_TWO_FACTOR_LOCK: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.FORBIDDEN,
  message:
    'This workspace lets in only people who have two-factor authentication on. Turn it on for your account, then open the workspace again.',
  messageKey: 'errors.dashboard.twoFactorRequired',
}

export const DASHBOARD_TWO_FACTOR_OWNER_ONLY: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.FORBIDDEN,
  message:
    'Only the owner of the workspace, signed in, can change whether it requires two-factor authentication.',
  messageKey: 'errors.dashboard.twoFactorOwnerOnly',
}

export const DASHBOARD_TWO_FACTOR_OWNER_FIRST: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.CONFLICT,
  message:
    'Turn two-factor authentication on for your own account before you require it from everyone.',
  messageKey: 'errors.dashboard.twoFactorOwnerFirst',
}

export const DASHBOARD_TWO_FACTOR_PEOPLE_ONLY: DashboardRefusalDetail = {
  kind: DASHBOARD_ERROR_CODES.FORBIDDEN,
  message:
    'Who has two-factor authentication on is shown to a signed-in person only, never to an API key.',
  messageKey: 'errors.dashboard.twoFactorPeopleOnly',
}

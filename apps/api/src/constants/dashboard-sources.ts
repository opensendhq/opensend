export const RESEND_API_ORIGIN: string = 'https://api.resend.com'

export const DASHBOARD_SOURCE_USER_AGENT: string = 'account-import/1'

export const DASHBOARD_SOURCE_ACCEPT: string = 'application/json'

export const DASHBOARD_SOURCE_TIMEOUT_MS: number = 10_000

export const DASHBOARD_SOURCE_WAIT_HEADERS: readonly string[] = ['retry-after', 'ratelimit-reset']

export const DASHBOARD_SOURCE_UNREACHABLE_STATUS: number = 0

export const DASHBOARD_SOURCE_BUSY_STATUS: number = 429

export const DASHBOARD_SOURCE_FAILED_MIN: number = 500

export const DASHBOARD_SOURCE_OK_MIN: number = 200

export const DASHBOARD_SOURCE_OK_MAX: number = 299

export const RESEND_RESTRICTED_KEY: string = 'restricted_api_key'

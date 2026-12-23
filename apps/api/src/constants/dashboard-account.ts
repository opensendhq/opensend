import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import type { DashboardAccountThrottles } from '#api/types/interfaces/dashboard-account'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

export const DASHBOARD_EMAIL_CODE_WINDOW_MS: number = 10 * 60 * 1000

export const DASHBOARD_EMAIL_CODE_MINUTES: number = 10

export const DASHBOARD_EMAIL_CODE_DIGITS: number = 6

export const DASHBOARD_EMAIL_CODE_SPACE: number = 1_000_000

export const DASHBOARD_EMAIL_CODE_FOLD: number = 1_000_000_007

export const DASHBOARD_EMAIL_CODE_SEED: number = 7

export const DASHBOARD_EMAIL_CODE_STEP: number = 31

export const DASHBOARD_EMAIL_CODE_PURPOSE: string = 'account-email:'

export const DASHBOARD_EMAIL_CODE_SHAPE: RegExp = /^\d{6}$/

export const DASHBOARD_EMAIL_CODE_SLOT: string = 'code'

export const DASHBOARD_EMAIL_NEW_SLOT: string = 'address'

export const DASHBOARD_EMAIL_CODES_PER_HOUR: number = 5

export const DASHBOARD_EMAIL_TRIES_PER_WINDOW: number = 5

export const DASHBOARD_EMAIL_HOUR_MS: number = 60 * 60 * 1000

export const DASHBOARD_ACCOUNT_THROTTLES: DashboardAccountThrottles = {
  SENT: 'email_change_sent',
  ADDRESS: 'email_change_address',
  TRIED: 'email_change_tried',
  MAILED: 'email_change_mailed',
}

export const DASHBOARD_ACCOUNT_LOG_SCOPE: string = 'account'

export const DASHBOARD_ACCOUNT_PERSONAL: DashboardCollection[] = [
  DASHBOARD_COLLECTIONS.VISITS,
  DASHBOARD_COLLECTIONS.ACTIVITY,
  DASHBOARD_COLLECTIONS.CHATS,
  DASHBOARD_COLLECTIONS.WORKSPACE_ORDERS,
  DASHBOARD_COLLECTIONS.OAUTH_GRANTS,
]

export const DASHBOARD_ACCOUNT_EMAIL_MAX: number = 254

export const DASHBOARD_TWO_FACTOR_CODE_MAX: number = 64

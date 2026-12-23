import { API_PATHS } from '#api/constants/api-paths'
import type { DashboardCodeAsked } from '#api/types/interfaces/dashboard'
import type { DashboardReviewSignedIn } from '#api/types/interfaces/dashboard-review'

export const DASHBOARD_REVIEW_PLUGIN: string = 'review-account'

export const DASHBOARD_REVIEW_PATH: string = API_PATHS.DASHBOARD_AUTH_SIGN_IN_REVIEW.slice(
  API_PATHS.DASHBOARD_AUTH.length,
)

export const DASHBOARD_REVIEW_PASSWORD_MIN: number = 24

export const DASHBOARD_REVIEW_ASKED: DashboardCodeAsked = { success: true, password: true }

export const DASHBOARD_REVIEW_SIGNED_IN: DashboardReviewSignedIn = { signedIn: true }

export const dashboardReviewPair = (email: string, password: string): string =>
  ['review-account', email, password].join('\n')

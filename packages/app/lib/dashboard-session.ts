import { DASHBOARD_SIGN_IN_NEXT_PARAM } from '@/constants/dashboard-sign-in'
import { APP_PATHS } from '@repo/api/constants/app-paths'

export const dashboardSignInPath = (next: string = ''): string =>
  next
    ? `${APP_PATHS.DASHBOARD_SIGN_IN}?${DASHBOARD_SIGN_IN_NEXT_PARAM}=${encodeURIComponent(next)}`
    : APP_PATHS.DASHBOARD_SIGN_IN

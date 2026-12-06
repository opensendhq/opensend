import type { AdminApiPaths } from '#api/types/interfaces/admin-api-paths'

export const ADMIN_API_PATHS: AdminApiPaths = {
  HEALTH: '/health',
  ACCESS_RETURN: '/access/return',
  SESSION: '/session',
  SIGN_IN_OPTIONS: '/sign-in/options',
  SIGN_IN_DEV_CODE: '/sign-in/dev-code',
  AUTH: '/auth',
  AUTH_SEND_CODE: '/auth/email-otp/send-verification-otp',
  AUTH_SIGN_IN_CODE: '/auth/sign-in/email-otp',
  AUTH_SIGN_OUT: '/auth/sign-out',
}

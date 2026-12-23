import { APP_PATHS } from '@repo/api/constants/app-paths'

export const SITE_LEGAL_IN_FORCE: string = '2026-12-22'

export const SITE_PRIVACY_IN_FORCE: string = '2026-12-23'

export const SITE_ACCESSIBILITY_REVIEWED: string = '2026-12-17'

export const SITE_LEGAL_DAYS: Record<string, string> = {
  [APP_PATHS.TERMS]: SITE_LEGAL_IN_FORCE,
  [APP_PATHS.PRIVACY]: SITE_PRIVACY_IN_FORCE,
  [APP_PATHS.ACCESSIBILITY]: SITE_ACCESSIBILITY_REVIEWED,
}

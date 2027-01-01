import type { AnalyticsIds } from '@/types/interfaces/analytics'
import { APP_PATHS } from '@repo/api/constants/app-paths'

export const ANALYTICS_IDS: AnalyticsIds = {
  GOOGLE: String(import.meta.env.VITE_PUBLIC_GOOGLE_ANALYTICS_ID ?? '').trim(),
  CLARITY: String(import.meta.env.VITE_PUBLIC_CLARITY_ID ?? '').trim(),
  HOTJAR: String(import.meta.env.VITE_PUBLIC_HOTJAR_ID ?? '').trim(),
}

export const ANALYTICS_GOOGLE_ID: RegExp = /^G-[A-Z0-9]{4,20}$/

export const ANALYTICS_CLARITY_ID: RegExp = /^[a-z0-9]{6,20}$/

export const ANALYTICS_HOTJAR_ID: RegExp = /^[0-9]{4,12}$/

export const ANALYTICS_GOOGLE_ORIGIN: string = 'https://www.googletagmanager.com'

export const ANALYTICS_CLARITY_ORIGIN: string = 'https://www.clarity.ms'

export const ANALYTICS_HOTJAR_ORIGIN: string = 'https://static.hotjar.com'

export const ANALYTICS_HOTJAR_VERSION: number = 6

export const ANALYTICS_GOOGLE_SCRIPT_ID: string = 'analytics-google'

export const ANALYTICS_CLARITY_SCRIPT_ID: string = 'analytics-clarity'

export const ANALYTICS_HOTJAR_SCRIPT_ID: string = 'analytics-hotjar'

export const ANALYTICS_SCRIPT_PRIORITY: RequestPriority = 'low'

export const ANALYTICS_CLARITY_MASK: string = 'data-clarity-mask'

export const ANALYTICS_CLARITY_MASK_ON: string = 'True'

export const ANALYTICS_HOTJAR_MASK: string = 'data-hj-suppress'

export const ANALYTICS_MASKED: Record<string, string> = {
  [ANALYTICS_CLARITY_MASK]: ANALYTICS_CLARITY_MASK_ON,
  [ANALYTICS_HOTJAR_MASK]: '',
}

export const ANALYTICS_QUERY_MARK: string = '?'

export const ANALYTICS_HELD_PATHS: string[] = [
  APP_PATHS.DASHBOARD_INVITATION,
  APP_PATHS.DASHBOARD_PASSWORD_RESET,
  APP_PATHS.DASHBOARD_SETUP,
  APP_PATHS.DASHBOARD_AUTHORIZE,
  APP_PATHS.DASHBOARD_DNS_RETURN,
]

export const ANALYTICS_IGNORED_ID: string = 'An analytics ID does not look right, so its tool is not loaded:'

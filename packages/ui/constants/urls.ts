import { APP_API_ORIGIN } from '@repo/api/constants/app-config'
import { publicUrl } from '@repo/api/url-values'

const env: Record<string, string | undefined> =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {}

const SITE_BUILT_MODE: string = 'production'

const pageOrigin: string = typeof window === 'undefined' ? '' : window.location.origin

export const BACKEND_URL: string = publicUrl(
  (env.VITE_PUBLIC_BACKEND_URL ?? APP_API_ORIGIN) || pageOrigin,
)

export const STATUS_PAGE_URL: string = (env.VITE_PUBLIC_STATUS_URL ?? '').trim()

export const SITE_URL: string = publicUrl((env.VITE_PUBLIC_SITE_URL ?? '').trim())

export const SITE_FEEDS: boolean = SITE_URL !== '' && env.MODE === SITE_BUILT_MODE

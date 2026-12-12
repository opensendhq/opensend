import { APP_API_ORIGIN } from '@repo/api/constants/app-config'
import { PRODUCT_STATUS_URL } from '@repo/api/constants/product-config'
import { publicUrl } from '@repo/api/url-values'

const env: Record<string, string | undefined> =
  (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {}

const SITE_BUILT_MODE: string = 'production'

const pageOrigin: string = typeof window === 'undefined' ? '' : window.location.origin

export const BACKEND_URL: string = publicUrl(
  (env.VITE_PUBLIC_BACKEND_URL ?? APP_API_ORIGIN) || pageOrigin,
)

export const STATUS_PAGE_URL: string = (env.VITE_PUBLIC_STATUS_URL ?? '').trim()

export const STATUS_PAGE_HREF: string = STATUS_PAGE_URL || PRODUCT_STATUS_URL

export const SITE_URL: string = publicUrl((env.VITE_PUBLIC_SITE_URL ?? '').trim())

const SURFACE_DASHBOARD: string = 'dashboard'

export const APP_URL: string = publicUrl((env.VITE_PUBLIC_APP_URL ?? '').trim())

export const SERVES_SITE: boolean = env.VITE_PUBLIC_SURFACE !== SURFACE_DASHBOARD

export const SERVES_DASHBOARD: boolean = !SERVES_SITE

export const SITE_FEEDS: boolean = SITE_URL !== '' && env.MODE === SITE_BUILT_MODE

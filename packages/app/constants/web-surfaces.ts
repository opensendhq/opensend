import {
  WEB_WORKER_DASHBOARD_PATHS,
  WEB_WORKER_HANDOVER_PATHS,
  WEB_WORKER_SIGN_IN_PATHS,
} from '@/constants/web-worker'
import { PRODUCT_SITE_URL } from '@repo/api/constants/product-config'
import { APP_URL, SERVES_DASHBOARD, SERVES_SITE, SITE_URL } from '@repo/ui/constants/urls'

export const DASHBOARD_SURFACE_PATHS: string[] = WEB_WORKER_DASHBOARD_PATHS

export const DASHBOARD_SIGN_IN_SURFACE_PATHS: string[] = WEB_WORKER_SIGN_IN_PATHS

export const DASHBOARD_HANDOVER_PATHS: string[] = WEB_WORKER_HANDOVER_PATHS

export const DASHBOARD_SURFACE_ORIGIN: string = SERVES_DASHBOARD ? '' : APP_URL

export const SITE_SURFACE_ORIGIN: string = SERVES_SITE ? '' : SITE_URL || PRODUCT_SITE_URL

export const SURFACE_HAS_SITE: boolean = SERVES_SITE || SITE_URL !== ''

export const SURFACE_TRAILING_SLASHES: RegExp = /\/+$/

export const SURFACE_LEADING_SLASHES: RegExp = /^[/\\]+/

export const SURFACE_OUTSIDE: RegExp = /^https?:\/\//

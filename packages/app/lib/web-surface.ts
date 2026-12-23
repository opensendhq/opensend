import { DASHBOARD_SITE_HREF } from '@/constants/dashboard-root'
import {
  DASHBOARD_HANDOVER_PATHS,
  DASHBOARD_SURFACE_ORIGIN,
  DASHBOARD_SURFACE_PATHS,
  SITE_SURFACE_ORIGIN,
  SURFACE_HAS_SITE,
  SURFACE_LEADING_SLASHES,
  SURFACE_TRAILING_SLASHES,
} from '@/constants/web-surfaces'
import type { WebSurfacePlace } from '@/types/interfaces/web-surfaces'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { SERVES_DASHBOARD } from '@repo/ui/constants/urls'

const under = (pathname: string, path: string): boolean =>
  pathname === path || pathname.startsWith(`${path}/`)

export const ofTheDashboard = (pathname: string): boolean =>
  pathname === '' || DASHBOARD_SURFACE_PATHS.some((path) => under(pathname, path))

export const withoutLegacyPrefix = (pathname: string): string | null =>
  under(pathname, APP_PATHS.DASHBOARD_LEGACY)
    ? pathname
        .slice(APP_PATHS.DASHBOARD_LEGACY.length)
        .replace(SURFACE_LEADING_SLASHES, APP_PATHS.DASHBOARD) || APP_PATHS.DASHBOARD
    : null

export const surfaceTargetOf = ({ pathname, search, hash }: WebSurfacePlace): string | null => {
  const trimmed = pathname.replace(SURFACE_TRAILING_SLASHES, '')
  const rest = `${search}${hash}`
  const legacy = withoutLegacyPrefix(trimmed)
  if (SERVES_DASHBOARD) {
    if (legacy !== null) return `${legacy}${rest}`
    if (ofTheDashboard(trimmed)) return null
    return SITE_SURFACE_ORIGIN ? `${SITE_SURFACE_ORIGIN}${pathname}${rest}` : null
  }
  const handed =
    legacy ?? (DASHBOARD_HANDOVER_PATHS.some((path) => under(trimmed, path)) ? pathname : null)
  return handed !== null && DASHBOARD_SURFACE_ORIGIN
    ? `${DASHBOARD_SURFACE_ORIGIN}${handed}${rest}`
    : null
}

export const brandTargetOf = (atRoot: boolean): string =>
  atRoot && SURFACE_HAS_SITE ? `${SITE_SURFACE_ORIGIN}${DASHBOARD_SITE_HREF}` : APP_PATHS.DASHBOARD

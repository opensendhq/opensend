import { DASHBOARD_NO_REDIRECT_PARAM, DASHBOARD_SITE_HREF } from '@/constants/dashboard-root'
import {
  DASHBOARD_SURFACE_HOME,
  DASHBOARD_SURFACE_ORIGIN,
  DASHBOARD_SURFACE_PATHS,
  SITE_SURFACE_ORIGIN,
  SURFACE_HAS_SITE,
  SURFACE_TRAILING_SLASHES,
} from '@/constants/web-surfaces'
import type { WebSurfacePlace } from '@/types/interfaces/web-surfaces'
import { APP_PATHS } from '@repo/api/constants/app-paths'

export const ofTheDashboard = (pathname: string): boolean =>
  DASHBOARD_SURFACE_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))

export const surfaceTargetOf = ({ pathname, search, hash }: WebSurfacePlace): string | null => {
  const trimmed = pathname.replace(SURFACE_TRAILING_SLASHES, '')
  const whole = `${pathname}${search}${hash}`
  if (ofTheDashboard(trimmed)) return DASHBOARD_SURFACE_ORIGIN ? `${DASHBOARD_SURFACE_ORIGIN}${whole}` : null
  if (!SITE_SURFACE_ORIGIN) return null
  const staying = new URLSearchParams(search).has(DASHBOARD_NO_REDIRECT_PARAM)
  return trimmed === '' && !staying ? DASHBOARD_SURFACE_HOME : `${SITE_SURFACE_ORIGIN}${whole}`
}

export const brandTargetOf = (atRoot: boolean): string =>
  atRoot && SURFACE_HAS_SITE ? DASHBOARD_SITE_HREF : APP_PATHS.DASHBOARD

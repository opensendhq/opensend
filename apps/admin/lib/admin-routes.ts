import {
  ADMIN_ROUTE_PARAM,
  ADMIN_ROUTE_SEPARATOR,
  ADMIN_ROUTE_TRAILING_SLASHES,
} from '@/constants/admin-worker'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'

export const adminPathOf = (pathname: string): string =>
  pathname.replace(ADMIN_ROUTE_TRAILING_SLASHES, '') || ADMIN_APP_PATHS.HOME

export const adminRouteMatches = (pattern: string, pathname: string): boolean => {
  const wanted = pattern.split(ADMIN_ROUTE_SEPARATOR)
  const given = adminPathOf(pathname).split(ADMIN_ROUTE_SEPARATOR)
  return (
    wanted.length === given.length &&
    wanted.every((part, index) =>
      part.startsWith(ADMIN_ROUTE_PARAM) ? Boolean(given[index]) : part === given[index],
    )
  )
}

export const adminIsRoute = (routes: string[], pathname: string): boolean =>
  routes.some((route) => adminRouteMatches(route, pathname))

export const adminIsUnder = (href: string, pathname: string): boolean => {
  const path = adminPathOf(pathname)
  return href === ADMIN_APP_PATHS.HOME
    ? path === href
    : path === href || path.startsWith(`${href}${ADMIN_ROUTE_SEPARATOR}`)
}

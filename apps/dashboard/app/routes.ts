import { type RouteConfig, route } from '@react-router/dev/routes'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { dashboardRoutes } from '@repo/app/app/route-groups'

export default [
  ...dashboardRoutes,
  route(APP_PATHS.NOT_FOUND, 'not-found.tsx', { id: 'not-found' }),
] satisfies RouteConfig

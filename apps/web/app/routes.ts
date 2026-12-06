import { type RouteConfig, index, route } from '@react-router/dev/routes'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import {
  blogRoutes,
  dashboardRoutes,
  designSystemRoutes,
  docsRoutes,
  productSiteRoutes,
  shareRoutes,
  templateRoutes,
} from '@repo/app/app/route-groups'

export default [
  index('home.tsx'),
  route(APP_PATHS.PRICING, 'pricing.tsx', { id: 'site-pricing' }),
  ...productSiteRoutes,
  ...blogRoutes,
  ...templateRoutes,
  ...shareRoutes,
  ...docsRoutes,
  ...dashboardRoutes,
  ...designSystemRoutes,
  route(APP_PATHS.NOT_FOUND, 'not-found.tsx'),
] satisfies RouteConfig

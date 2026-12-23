import { type RouteConfigEntry, layout, route } from '@react-router/dev/routes'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import {
  BLOG_PAGE_ROUTES,
  DASHBOARD_AUTHORIZE_ROUTE_FILE,
  DASHBOARD_INDEX_ROUTE_FILE,
  DASHBOARD_INVITATION_ROUTE_FILE,
  DASHBOARD_LAYOUT_ROUTE_FILE,
  DASHBOARD_PAGE_ROUTES,
  DASHBOARD_PASSWORD_RESET_ROUTE_FILE,
  DASHBOARD_SETUP_ROUTE_FILE,
  DASHBOARD_SIGN_IN_ROUTE_FILE,
  DOCS_LAYOUT_ROUTE_FILE,
  DOCS_PAGE_ROUTES,
  PRODUCT_SITE_ROUTE_FILE,
  PRODUCT_SITE_ROUTES,
  SHARE_SHEET_ROUTE_FILE,
  SITE_CHANGELOG_ROUTE_FILE,
  TEMPLATE_PAGE_ROUTES,
} from '../constants/app-routes'

export const designSystemRoutes: RouteConfigEntry[] = [
  layout('design-system/layout.tsx', { id: 'design-system' }, [
    route(APP_PATHS.DESIGN_SYSTEM, 'design-system/page.tsx', { id: 'design-system-home' }),
    route(APP_PATHS.DESIGN_SYSTEM_PAGE, 'design-system/catalog.tsx', {
      id: 'design-system-catalog',
    }),
  ]),
]

export const dashboardRoutes: RouteConfigEntry[] = [
  route(APP_PATHS.DASHBOARD_SIGN_IN, DASHBOARD_SIGN_IN_ROUTE_FILE, { id: 'dashboard-sign-in' }),
  route(APP_PATHS.DASHBOARD_INVITATION, DASHBOARD_INVITATION_ROUTE_FILE, {
    id: 'dashboard-invitation',
  }),
  route(APP_PATHS.DASHBOARD_SETUP, DASHBOARD_SETUP_ROUTE_FILE, { id: 'dashboard-setup' }),
  route(APP_PATHS.DASHBOARD_PASSWORD_RESET, DASHBOARD_PASSWORD_RESET_ROUTE_FILE, {
    id: 'dashboard-password-reset',
  }),
  route(APP_PATHS.DASHBOARD_AUTHORIZE, DASHBOARD_AUTHORIZE_ROUTE_FILE, {
    id: 'dashboard-authorize',
  }),
  layout(DASHBOARD_LAYOUT_ROUTE_FILE, { id: 'dashboard' }, [
    route(APP_PATHS.DASHBOARD, DASHBOARD_INDEX_ROUTE_FILE, { id: 'dashboard-index' }),
    ...DASHBOARD_PAGE_ROUTES.map(([path, file, id]) => route(path, file, { id })),
  ]),
]

export const docsRoutes: RouteConfigEntry[] = [
  layout(
    DOCS_LAYOUT_ROUTE_FILE,
    { id: 'docs' },
    DOCS_PAGE_ROUTES.map(([path, file, id]) => route(path, file, { id })),
  ),
]

export const blogRoutes: RouteConfigEntry[] = BLOG_PAGE_ROUTES.map(([path, file, id]) =>
  route(path, file, { id }),
)

export const templateRoutes: RouteConfigEntry[] = TEMPLATE_PAGE_ROUTES.map(([path, file, id]) =>
  route(path, file, { id }),
)

export const productSiteRoutes: RouteConfigEntry[] = [
  ...PRODUCT_SITE_ROUTES.map(([path, id]) => route(path, PRODUCT_SITE_ROUTE_FILE, { id })),
  route(APP_PATHS.CHANGELOG_TRACK, SITE_CHANGELOG_ROUTE_FILE, { id: 'site-changelog' }),
]

export const shareRoutes: RouteConfigEntry[] = [
  route(APP_PATHS.SHARE_SHEET, SHARE_SHEET_ROUTE_FILE, { id: 'share-sheet' }),
]

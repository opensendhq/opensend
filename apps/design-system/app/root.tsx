import { DesignSystemRootLayout } from '@repo/app/components/design-system/design-system-root-layout'
import { DashboardHydrateFallback } from '@repo/app/components/dashboard/dashboard-hydrate-fallback'
import { DashboardRootError } from '@repo/app/components/dashboard/dashboard-root-error'
import { DASHBOARD_ROOT_LINKS } from '@repo/app/constants/dashboard-root-links'
import { DESIGN_SYSTEM_TITLE } from '@repo/app/constants/design-system'
import { dashboardMeta } from '@repo/app/lib/dashboard-meta'
import type { LinksFunction, MetaFunction } from 'react-router'
import { withStyles } from '@repo/app/lib/root-links'
import styles from '@/app/app.css?url'
import { Outlet } from 'react-router'

export const links: LinksFunction = () => withStyles(styles, DASHBOARD_ROOT_LINKS)

export const meta: MetaFunction = () => dashboardMeta(DESIGN_SYSTEM_TITLE)

export const Layout = DesignSystemRootLayout

export const HydrateFallback = DashboardHydrateFallback

export const ErrorBoundary = DashboardRootError

export default function App() {
  return <Outlet />
}

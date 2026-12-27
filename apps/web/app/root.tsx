import { DashboardHydrateFallback } from '@repo/app/components/dashboard/dashboard-hydrate-fallback'
import { DashboardRootError } from '@repo/app/components/dashboard/dashboard-root-error'
import { DASHBOARD_ROOT_META } from '@repo/app/constants/dashboard-root-links'
import { SiteRootLayout } from '@repo/app/components/site/site-root-layout'
import { SITE_ROOT_LINKS } from '@repo/app/constants/site-root-links'
import type { LinksFunction, MetaFunction } from 'react-router'
import { useAnalytics } from '@repo/app/hooks/use-analytics'
import { SITE_SAMPLE_ZONE } from '@repo/app/constants/site'
import { withStyles } from '@repo/app/lib/root-links'
import { pinSampleZone } from '@repo/app/lib/sample-zone'
import styles from '@/app/app.css?url'
import { Outlet } from 'react-router'

pinSampleZone(SITE_SAMPLE_ZONE)

export const links: LinksFunction = () => withStyles(styles, SITE_ROOT_LINKS)

export const meta: MetaFunction = () => DASHBOARD_ROOT_META

export const Layout = SiteRootLayout

export const HydrateFallback = DashboardHydrateFallback

export const ErrorBoundary = DashboardRootError

export default function App() {
  useAnalytics()
  return <Outlet />
}

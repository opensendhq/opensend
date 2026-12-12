import '@/app/app.css'
import { DashboardHydrateFallback } from '@repo/app/components/dashboard/dashboard-hydrate-fallback'
import { DashboardRootError } from '@repo/app/components/dashboard/dashboard-root-error'
import { DashboardRootLayout } from '@repo/app/components/dashboard/dashboard-root-layout'
import {
  DASHBOARD_ROOT_LINKS,
  DASHBOARD_ROOT_META,
} from '@repo/app/constants/dashboard-root-links'
import { useAnalytics } from '@repo/app/hooks/use-analytics'
import type { LinksFunction, MetaFunction } from 'react-router'
import { Outlet } from 'react-router'

export const links: LinksFunction = () => DASHBOARD_ROOT_LINKS

export const meta: MetaFunction = () => DASHBOARD_ROOT_META

export const Layout = DashboardRootLayout

export const HydrateFallback = DashboardHydrateFallback

export const ErrorBoundary = DashboardRootError

export default function App() {
  useAnalytics()
  return <Outlet />
}

import '@/app/app.css'
import { AdminRootError } from '@/components/admin-root-error'
import { AdminRootLayout } from '@/components/admin-root-layout'
import { ADMIN_ROOT_LINKS } from '@/constants/admin-root'
import { adminMeta } from '@/lib/admin-meta'
import { DashboardHydrateFallback } from '@repo/app/components/dashboard/dashboard-hydrate-fallback'
import { m } from '@repo/messages/paraglide/messages'
import type { LinksFunction, MetaFunction } from 'react-router'
import { Outlet } from 'react-router'

export const links: LinksFunction = () => ADMIN_ROOT_LINKS

export const meta: MetaFunction = () => adminMeta(m['admin.meta.app']())

export const Layout = AdminRootLayout

export const HydrateFallback = DashboardHydrateFallback

export const ErrorBoundary = AdminRootError

export default function App() {
  return <Outlet />
}

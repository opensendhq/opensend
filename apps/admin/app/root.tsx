import { DashboardHydrateFallback } from '@repo/app/components/dashboard/dashboard-hydrate-fallback'
import { AdminRootLayout } from '@/components/admin-root-layout'
import type { LinksFunction, MetaFunction } from 'react-router'
import { AdminRootError } from '@/components/admin-root-error'
import { ADMIN_ROOT_LINKS } from '@/constants/admin-root'
import { m } from '@repo/messages/paraglide/messages'
import { withStyles } from '@repo/app/lib/root-links'
import { adminMeta } from '@/lib/admin-meta'
import styles from '@/app/app.css?url'
import { Outlet } from 'react-router'

export const links: LinksFunction = () => withStyles(styles, ADMIN_ROOT_LINKS)

export const meta: MetaFunction = () => adminMeta(m['admin.meta.app']())

export const Layout = AdminRootLayout

export const HydrateFallback = DashboardHydrateFallback

export const ErrorBoundary = AdminRootError

export default function App() {
  return <Outlet />
}

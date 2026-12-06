import { SiteNotFound } from '@repo/app/components/site/site-not-found'
import { DASHBOARD_NOT_FOUND_TITLE } from '@repo/app/constants/dashboard-root-copy'
import { dashboardMeta } from '@repo/app/lib/dashboard-meta'

export const meta = () => dashboardMeta(DASHBOARD_NOT_FOUND_TITLE)

export default function NotFoundRoute() {
  return <SiteNotFound />
}

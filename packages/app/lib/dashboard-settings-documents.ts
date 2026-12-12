import { SITE_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import { markdownPathOf } from '@/lib/markdown'
import { siteLegalDay } from '@/lib/site-legal'
import type {
  DashboardSettingsDocument,
  DashboardSettingsDocumentPage,
} from '@/types/interfaces/dashboard-settings-pages'
import { m } from '@repo/messages/paraglide/messages'

export const dashboardSettingsDocument = (
  page: DashboardSettingsDocumentPage,
): DashboardSettingsDocument => ({
  id: page.id,
  name: page.name(),
  lede: page.lede(),
  icon: page.icon,
  href: `${SITE_SURFACE_ORIGIN}${page.path}`,
  twin: `${SITE_SURFACE_ORIGIN}${markdownPathOf(page.path)}`,
  updated: page.since ? m['site.legal.inForce']({ date: siteLegalDay(page.since) }) : null,
})

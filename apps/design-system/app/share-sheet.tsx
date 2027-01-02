import { SiteShareSheetPage } from '@repo/app/components/site/site-share-sheet-page'
import { dashboardMeta } from '@repo/app/lib/dashboard-meta'
import { m } from '@repo/messages/paraglide/messages'
import type { MetaFunction } from 'react-router'

export const meta: MetaFunction = () => dashboardMeta(m['site.share.sheetTitle']())

export default function ShareSheetRoute() {
  return <SiteShareSheetPage />
}

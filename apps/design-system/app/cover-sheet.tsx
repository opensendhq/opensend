import { BlogCoverSheetPage } from '@repo/app/components/blog/blog-cover-sheet-page'
import { dashboardMeta } from '@repo/app/lib/dashboard-meta'
import { m } from '@repo/messages/paraglide/messages'
import type { MetaFunction } from 'react-router'

export const meta: MetaFunction = () => dashboardMeta(m['blog.covers.sheetTitle']())

export default function CoverSheetRoute() {
  return <BlogCoverSheetPage />
}

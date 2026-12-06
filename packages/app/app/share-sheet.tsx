import { SiteShareSheetPage } from '@/components/site/site-share-sheet-page'
import { blogCoverSheetMeta } from '@/lib/blog-meta'

export const meta = () => blogCoverSheetMeta()

export default function ShareSheetRoute() {
  return <SiteShareSheetPage />
}

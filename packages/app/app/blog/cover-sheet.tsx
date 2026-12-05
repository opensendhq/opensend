import { BlogCoverSheetPage } from '@/components/blog/blog-cover-sheet-page'
import { blogCoverSheetMeta } from '@/lib/blog-meta'

export const meta = () => blogCoverSheetMeta()

export default function BlogCoverSheetRoute() {
  return <BlogCoverSheetPage />
}

import { BlogIndexPage } from '@/components/blog/blog-index-page'
import { blogIndexMeta } from '@/lib/blog-meta'

export const meta = () => blogIndexMeta()

export default function BlogIndexRoute() {
  return <BlogIndexPage />
}

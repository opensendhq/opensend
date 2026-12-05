import { BlogAuthorPage } from '@/components/blog/blog-author-page'
import { blogAuthorOf } from '@/lib/blog'
import { blogAuthorMeta } from '@/lib/blog-meta'
import type { MetaArgs } from 'react-router'

export const meta = ({ params }: MetaArgs) => blogAuthorMeta(blogAuthorOf(params.author))

export default function BlogAuthorRoute() {
  return <BlogAuthorPage />
}

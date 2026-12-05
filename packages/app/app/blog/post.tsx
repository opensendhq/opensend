import { BlogPostPage } from '@/components/blog/blog-post-page'
import { blogPostOf } from '@/lib/blog'
import { blogPostMeta } from '@/lib/blog-meta'
import type { MetaArgs } from 'react-router'

export const meta = ({ params }: MetaArgs) => blogPostMeta(blogPostOf(params.post))

export default function BlogPostRoute() {
  return <BlogPostPage />
}

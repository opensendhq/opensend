import { BlogIndexPage } from '@/components/blog/blog-index-page'
import { blogTagOf } from '@/lib/blog'
import { blogTagMeta } from '@/lib/blog-meta'
import type { MetaArgs } from 'react-router'
import { useParams } from 'react-router'

export const meta = ({ params }: MetaArgs) => blogTagMeta(blogTagOf(params.tag))

export default function BlogTagRoute() {
  const { tag = '' } = useParams()

  return <BlogIndexPage tag={tag} />
}

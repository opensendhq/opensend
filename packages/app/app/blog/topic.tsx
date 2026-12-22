import { BlogIndexPage } from '@/components/blog/blog-index-page'
import { blogTopicOf } from '@/lib/blog'
import { blogTopicMeta } from '@/lib/blog-meta'
import type { MetaArgs } from 'react-router'
import { useParams } from 'react-router'

export const meta = ({ params }: MetaArgs) => blogTopicMeta(blogTopicOf(params.topic))

export default function BlogTopicRoute() {
  const { topic = '' } = useParams()

  return <BlogIndexPage topic={topic} />
}

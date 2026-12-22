import { DocsMissing } from '@/components/docs/docs-missing'
import { DocsTopicPage } from '@/components/docs/docs-topic-page'
import { docsHeadOf, docsMeta, docsPageMeta } from '@/lib/docs'
import { docsPageLoads } from '@/lib/docs-page-loading'
import { m } from '@repo/messages/paraglide/messages'
import { type MetaArgs, useParams } from 'react-router'

export const meta = ({ params, location }: MetaArgs) => {
  const head = docsHeadOf(params.topic)
  return head
    ? docsPageMeta(head, location.pathname)
    : docsMeta(m['docs.missing.title'](), m['docs.missing.lede'](), location.pathname)
}

export default function DocsTopicRoute() {
  const { topic } = useParams()

  return docsPageLoads(topic) ? <DocsTopicPage slug={topic} /> : <DocsMissing />
}

import { DocsMissing } from '@/components/docs/docs-missing'
import { DocsPageView } from '@/components/docs/docs-page-view'
import { docsMeta, docsPageOf } from '@/lib/docs'
import { m } from '@repo/messages/paraglide/messages'
import { type MetaArgs, useParams } from 'react-router'

export const meta = ({ params, location }: MetaArgs) => {
  const page = docsPageOf(params.topic)
  return docsMeta(
    page?.title ?? m['docs.missing.title'](),
    page?.lede ?? m['docs.missing.lede'](),
    location.pathname,
  )
}

export default function DocsTopicRoute() {
  const { topic } = useParams()
  const page = topic ? docsPageOf(topic) : undefined

  return page ? <DocsPageView page={page} /> : <DocsMissing />
}

import { DocsPageView } from '@/components/docs/docs-page-view'
import { docsPageLoading } from '@/lib/docs-page-loading'
import type { DocsTopicPageProps } from '@/types/interfaces/docs'
import { use } from 'react'

export function DocsTopicPage({ slug }: DocsTopicPageProps) {
  return <DocsPageView page={use(docsPageLoading(slug))} />
}

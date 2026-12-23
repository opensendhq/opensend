import { DocsPageView } from '@/components/docs/docs-page-view'
import { docsPageLoading } from '@/lib/docs-page-loading'
import type { DocsTopicPageProps } from '@/types/interfaces/docs'
import { useKeptPromise } from '@repo/ui/hooks/use-kept-promise'

export function DocsTopicPage({ slug }: DocsTopicPageProps) {
  return <DocsPageView page={useKeptPromise(docsPageLoading(slug))} />
}

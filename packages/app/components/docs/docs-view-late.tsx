import { docsViewTableLoading } from '@/lib/docs-view-loading'
import type { DocsViewProps } from '@/types/interfaces/docs'
import { useKeptPromise } from '@repo/ui/hooks/use-kept-promise'

export function DocsViewLate({ view }: DocsViewProps) {
  const { DocsViewTable } = useKeptPromise(docsViewTableLoading())

  return <DocsViewTable view={view} />
}

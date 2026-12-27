import { DocsMethodPage } from '@/components/docs/docs-method-page'
import { DocsMissing } from '@/components/docs/docs-missing'
import { docsMethodsLoading } from '@/lib/docs-methods'
import type { DocsMethodDetailProps } from '@/types/interfaces/docs'
import { useKeptPromise } from '@repo/ui/hooks/use-kept-promise'

export function DocsMethodDetail({ face, resource, call }: DocsMethodDetailProps) {
  const method = useKeptPromise(docsMethodsLoading(resource)).find((entry) => entry.call === call)

  return method ? (
    <DocsMethodPage key={`${face}:${method.name}`} method={method} face={face} resource={resource} />
  ) : (
    <DocsMissing />
  )
}

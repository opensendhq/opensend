import { DocsServiceMark } from '@/components/docs/docs-service-mark'
import { DOCS_SERVICE_HEAD_CLASS } from '@/constants/docs-services'
import { docsServiceOf } from '@/lib/docs-service'
import type { DocsServiceHeadProps } from '@/types/interfaces/docs-services'

export function DocsServiceHead({ title }: DocsServiceHeadProps) {
  if (!docsServiceOf(title)) return title

  return (
    <span className={DOCS_SERVICE_HEAD_CLASS}>
      <DocsServiceMark name={title} />
      {title}
    </span>
  )
}

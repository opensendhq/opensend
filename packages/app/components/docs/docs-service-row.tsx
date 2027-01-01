import { DocsServiceMark } from '@/components/docs/docs-service-mark'
import { DOCS_SERVICE_ROW_CLASS } from '@/constants/docs-services'
import type { DocsServiceRowProps } from '@/types/interfaces/docs-services'

export function DocsServiceRow({ name, children }: DocsServiceRowProps) {
  return (
    <span className={DOCS_SERVICE_ROW_CLASS}>
      <DocsServiceMark name={name} />
      <span className="min-w-0">{children}</span>
    </span>
  )
}

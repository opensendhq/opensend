import { DOCS_SERVICE_MARK_CLASS } from '@/constants/docs-services'
import { docsServiceOf } from '@/lib/docs-service'
import type { DocsServiceMarkProps } from '@/types/interfaces/docs-services'
import { LanguageMark } from '@repo/ui/components/docs/language-mark'

export function DocsServiceMark({ name }: DocsServiceMarkProps) {
  const service = docsServiceOf(name)
  const Mark = service?.icon

  if (Mark) return <Mark className={DOCS_SERVICE_MARK_CLASS} />
  if (service?.brand) {
    return <LanguageMark language={service.brand} className={DOCS_SERVICE_MARK_CLASS} />
  }

  return <span aria-hidden className={DOCS_SERVICE_MARK_CLASS} />
}

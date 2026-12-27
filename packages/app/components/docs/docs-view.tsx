import { DocsGuidesList } from '@/components/docs/docs-guides-list'
import { DocsResourcesList } from '@/components/docs/docs-resources-list'
import { DocsViewLate } from '@/components/docs/docs-view-late'
import { DOCS_GUIDE_GROUPS } from '@/constants/docs-guide-heads'
import { DOCS_VIEWS } from '@/constants/docs-views'
import type { DocsViewProps } from '@/types/interfaces/docs'

export function DocsView({ view }: DocsViewProps) {
  if (view === DOCS_VIEWS.RESOURCES) return <DocsResourcesList />

  const guides = DOCS_GUIDE_GROUPS.find((group) => group.id === view)

  return guides ? <DocsGuidesList group={guides} /> : <DocsViewLate view={view} />
}

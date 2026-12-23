import { DocsEventsList } from '@/components/docs/docs-events-list'
import { DocsGuidesList } from '@/components/docs/docs-guides-list'
import { DocsResourcesList } from '@/components/docs/docs-resources-list'
import { DocsText } from '@/components/docs/docs-text'
import { DOCS_CODE_CLASS } from '@/constants/docs'
import { DOCS_VIEWS } from '@/constants/docs-views'
import { DOCS_GUIDE_GROUPS } from '@/constants/docs-guide-heads'
import { docsViewTable } from '@/lib/docs-views'
import type { DocsViewProps } from '@/types/interfaces/docs'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { Link } from 'react-router'

export function DocsView({ view }: DocsViewProps) {
  if (view === DOCS_VIEWS.RESOURCES) return <DocsResourcesList />
  if (view === DOCS_VIEWS.EVENTS) return <DocsEventsList />

  const guides = DOCS_GUIDE_GROUPS.find((group) => group.id === view)
  if (guides) return <DocsGuidesList group={guides} />

  const table = docsViewTable(view)
  const { links } = table

  return (
    <ResponsiveTable
      label={table.label}
      head={table.head}
      rows={table.rows}
      groups={table.groups}
      cell={(value, column, row) =>
        links && column === 0 ? (
          <Link to={links[row] ?? ''}>
            <code className={DOCS_CODE_CLASS}>{value}</code>
          </Link>
        ) : (
          <DocsText text={value} />
        )
      }
    />
  )
}

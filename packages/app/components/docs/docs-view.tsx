import { DocsEventsList } from '@/components/docs/docs-events-list'
import { DocsResourcesList } from '@/components/docs/docs-resources-list'
import { DocsText } from '@/components/docs/docs-text'
import { DOCS_CODE_CLASS, DOCS_VIEWS } from '@/constants/docs'
import { docsViewTable } from '@/lib/docs-views'
import type { DocsViewProps } from '@/types/interfaces/docs'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { Link } from 'react-router'

export function DocsView({ view }: DocsViewProps) {
  if (view === DOCS_VIEWS.RESOURCES) return <DocsResourcesList />
  if (view === DOCS_VIEWS.EVENTS) return <DocsEventsList />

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

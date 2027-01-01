import { DocsServiceHead } from '@/components/docs/docs-service-head'
import { DocsServiceRow } from '@/components/docs/docs-service-row'
import { DocsText } from '@/components/docs/docs-text'
import { docsNamesServices } from '@/lib/docs-service'
import type { DocsTableProps } from '@/types/interfaces/docs-services'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'

export function DocsTable({ block, links }: DocsTableProps) {
  const marked = docsNamesServices(block.rows.map(([lead = '']) => lead))

  return (
    <ResponsiveTable
      label={block.label}
      head={block.head}
      rows={block.rows}
      wide={block.wide}
      headCell={(title) => <DocsServiceHead title={title} />}
      cell={(value, column) =>
        marked && column === 0 ? (
          <DocsServiceRow name={value}>
            <DocsText text={value} links={links} />
          </DocsServiceRow>
        ) : (
          <DocsText text={value} links={links} />
        )
      }
    />
  )
}

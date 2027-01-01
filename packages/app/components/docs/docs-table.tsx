import { DocsServiceHead } from '@/components/docs/docs-service-head'
import { DocsServiceRow } from '@/components/docs/docs-service-row'
import { DocsText } from '@/components/docs/docs-text'
import { DOCS_LEAD_CODE, DOCS_LEAD_CODE_CLASS } from '@/constants/docs'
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
      cell={(value, column) => {
        const text = <DocsText text={value} links={links} />
        if (column > 0) return text
        if (marked) return <DocsServiceRow name={value}>{text}</DocsServiceRow>
        return DOCS_LEAD_CODE.test(value) ? (
          <span className={DOCS_LEAD_CODE_CLASS}>{text}</span>
        ) : (
          text
        )
      }}
    />
  )
}

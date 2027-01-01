import { HTML_CHECKER_LIST_WIDTH } from '@/constants/site-tool-html-email-checker'
import { htmlCheckerLinkColumns } from '@/constants/site-tool-html-email-checker-columns'
import { useSiteToolPages } from '@/hooks/use-site-tool-pages'
import { htmlCheckerLinks } from '@/lib/html-checker'
import type { HtmlCheckerListProps } from '@/types/interfaces/site-tool-html-email-checker'
import { Link } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function HtmlEmailCheckerLinks({ report, onShow }: HtmlCheckerListProps) {
  const links = useMemo(() => htmlCheckerLinks(report.scan), [report])
  const { shown, pagination } = useSiteToolPages(links)

  return (
    <DataTable
      items={shown}
      columns={htmlCheckerLinkColumns(onShow)}
      itemKey={({ from }) => String(from)}
      minWidth={HTML_CHECKER_LIST_WIDTH}
      pagination={pagination}
      paginationNoun={m['site.tools.htmlEmailChecker.links.noun']()}
      empty={{
        icon: Link,
        title: m['site.tools.htmlEmailChecker.links.emptyTitle'](),
        description: m['site.tools.htmlEmailChecker.links.emptyLine'](),
      }}
    />
  )
}

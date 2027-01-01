import { HTML_CHECKER_LIST_WIDTH } from '@/constants/site-tool-html-email-checker'
import { htmlCheckerPictureColumns } from '@/constants/site-tool-html-email-checker-columns'
import { useSiteToolPages } from '@/hooks/use-site-tool-pages'
import { htmlCheckerPictures } from '@/lib/html-checker'
import type { HtmlCheckerListProps } from '@/types/interfaces/site-tool-html-email-checker'
import { Image } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function HtmlEmailCheckerPictures({ report, onShow }: HtmlCheckerListProps) {
  const pictures = useMemo(() => htmlCheckerPictures(report.scan), [report])
  const { shown, pagination } = useSiteToolPages(pictures)

  return (
    <DataTable
      items={shown}
      columns={htmlCheckerPictureColumns(onShow)}
      itemKey={({ from, ground }) => `${from}-${ground}`}
      minWidth={HTML_CHECKER_LIST_WIDTH}
      pagination={pagination}
      paginationNoun={m['site.tools.htmlEmailChecker.pictures.noun']()}
      empty={{
        icon: Image,
        title: m['site.tools.htmlEmailChecker.pictures.emptyTitle'](),
        description: m['site.tools.htmlEmailChecker.pictures.emptyLine'](),
      }}
    />
  )
}

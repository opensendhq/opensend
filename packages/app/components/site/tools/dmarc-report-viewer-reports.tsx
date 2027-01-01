import { SiteToolWide } from '@/components/site/site-tool-wide'
import { siteToolDmarcReportColumns } from '@/constants/site-tool-dmarc-report-columns'
import { SITE_TOOL_DMARC_REPORTS_WIDTH } from '@/constants/site-tool-dmarc-report-viewer'
import { useSiteToolPages } from '@/hooks/use-site-tool-pages'
import type { SiteToolDmarcReportsProps } from '@/types/interfaces/site-tool-dmarc-report-viewer'
import { m } from '@repo/messages/paraglide/messages'
import { DataTable } from '@repo/ui/components/data-table'
import { useMemo } from 'react'

export function DmarcReportViewerReports({ reports }: SiteToolDmarcReportsProps) {
  const columns = useMemo(() => siteToolDmarcReportColumns(), [])
  const { shown, pagination } = useSiteToolPages(reports)

  return (
    <SiteToolWide title={m['site.tools.dmarcReportViewer.table.title']()}>
      <DataTable
        items={shown}
        columns={columns}
        itemKey={(report, index) => `${report.reportId}-${index}`}
        minWidth={SITE_TOOL_DMARC_REPORTS_WIDTH}
        pagination={pagination}
        empty={{ title: m['site.tools.dmarcReportViewer.table.emptyTitle']() }}
      />
    </SiteToolWide>
  )
}

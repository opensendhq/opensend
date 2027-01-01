import { SiteToolPage } from '@/components/site/site-tool-page'
import { DmarcReportViewer } from '@/components/site/tools/dmarc-report-viewer'
import { DmarcReportViewerReference } from '@/components/site/tools/dmarc-report-viewer-reference'
import { SITE_TOOL_DMARC_REPORT_VIEWER_COPY } from '@/constants/site-tool-dmarc-report-viewer'

export function SiteToolDmarcReportViewer() {
  return (
    <SiteToolPage
      copy={SITE_TOOL_DMARC_REPORT_VIEWER_COPY}
      reference={<DmarcReportViewerReference />}
    >
      <DmarcReportViewer />
    </SiteToolPage>
  )
}

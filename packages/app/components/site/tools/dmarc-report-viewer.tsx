import { SiteToolPane } from '@/components/site/site-tool-pane'
import { SiteToolPanes } from '@/components/site/site-tool-panes'
import { DmarcReportViewerAnswer } from '@/components/site/tools/dmarc-report-viewer-answer'
import { DmarcReportViewerInput } from '@/components/site/tools/dmarc-report-viewer-input'
import { DmarcReportViewerReports } from '@/components/site/tools/dmarc-report-viewer-reports'
import { DmarcReportViewerSources } from '@/components/site/tools/dmarc-report-viewer-sources'
import { useSiteToolDmarcReportViewer } from '@/hooks/use-site-tool-dmarc-report-viewer'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'
import { FileDropZone } from '@repo/ui/components/file-drop-zone'

export function DmarcReportViewer() {
  const state = useSiteToolDmarcReportViewer()
  const { view, files, text } = state

  return (
    <>
      <FileDropZone
        paste
        onFiles={state.onFiles}
        title={m['site.tools.dmarcReportViewer.dropTitle']()}
        hint={m['site.tools.dmarcReportViewer.dropHint']()}
      >
        <SiteToolPanes>
          <SiteToolPane
            title={m['site.tools.dmarcReportViewer.inTitle']()}
            actions={
              files.length > 0 || text ? (
                <Button type="button" variant="ghost" size="sm" onClick={state.onClear}>
                  {m['site.tools.dmarcReportViewer.clear']()}
                </Button>
              ) : null
            }
          >
            <DmarcReportViewerInput state={state} />
          </SiteToolPane>
          <SiteToolPane title={m['site.tools.dmarcReportViewer.outTitle']()}>
            <DmarcReportViewerAnswer state={state} />
          </SiteToolPane>
        </SiteToolPanes>
      </FileDropZone>
      {view ? <DmarcReportViewerSources rows={view.rows} /> : null}
      {view && view.reports.length > 1 ? <DmarcReportViewerReports reports={view.reports} /> : null}
    </>
  )
}

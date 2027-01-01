import { EML_VIEWER_ACCEPT, EML_VIEWER_EXAMPLES } from '@/constants/site-tool-eml-viewer'
import { EmlViewerOpened } from '@/components/site/tools/eml-viewer-opened'
import { EmlViewerAnswer } from '@/components/site/tools/eml-viewer-answer'
import { SITE_TOOL_EMAIL_SOURCE_CLASS } from '@/constants/site-tool-email'
import { EmlViewerViews } from '@/components/site/tools/eml-viewer-views'
import { useSiteToolEmlViewer } from '@/hooks/use-site-tool-eml-viewer'
import { EmailSource } from '@/components/site/tools/email-source'
import { FileDropZone } from '@repo/ui/components/file-drop-zone'
import { SiteToolPanes } from '@/components/site/site-tool-panes'
import { SiteToolPane } from '@/components/site/site-tool-pane'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'

export function EmlViewer() {
  const state = useSiteToolEmlViewer()
  const { text, opened, error, report, trail } = state

  return (
    <>
      <FileDropZone
        paste
        onFiles={state.onFiles}
        title={m['site.tools.emlViewer.dropTitle']()}
        hint={m['site.tools.emlViewer.dropHint']()}
      >
        <SiteToolPanes>
          <SiteToolPane
            title={m['site.tools.emlViewer.inTitle']()}
            actions={
              text || opened || error ? (
                <Button type="button" variant="ghost" size="sm" onClick={state.onClear}>
                  {m['site.tools.emlViewer.clear']()}
                </Button>
              ) : null
            }
          >
            <div className={SITE_TOOL_EMAIL_SOURCE_CLASS}>
              <EmailSource
                title={m['site.tools.emlViewer.dropTitle']()}
                hint={m['site.tools.emlViewer.dropHint']()}
                choose={m['site.tools.emlViewer.choose']()}
                accept={EML_VIEWER_ACCEPT}
                label={m['site.tools.emlViewer.pasteLabel']()}
                placeholder={m['site.tools.emlViewer.pastePlaceholder']()}
                note={m['site.tools.emlViewer.limit']()}
                value={text}
                examples={EML_VIEWER_EXAMPLES.map(({ id, label }) => ({ id, label: label() }))}
                onText={state.onText}
                onFiles={state.onFiles}
                onExample={state.onExample}
              >
                {opened ? <EmlViewerOpened opened={opened} onRemove={state.onClear} /> : null}
              </EmailSource>
            </div>
          </SiteToolPane>
          <SiteToolPane title={m['site.tools.emlViewer.outTitle']()}>
            <EmlViewerAnswer state={state} />
          </SiteToolPane>
        </SiteToolPanes>
      </FileDropZone>
      {report ? (
        <EmlViewerViews
          key={trail.length}
          report={report}
          name={trail.at(-1)?.name ?? opened?.name ?? ''}
          inner={trail.at(-1)?.name ?? ''}
          onOpen={state.onOpen}
          onBack={state.onBack}
        />
      ) : null}
    </>
  )
}

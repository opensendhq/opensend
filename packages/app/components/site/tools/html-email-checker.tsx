import {
  HTML_CHECKER_ACCEPT,
  HTML_CHECKER_EXAMPLES,
} from '@/constants/site-tool-html-email-checker'
import { HtmlEmailCheckerAnswer } from '@/components/site/tools/html-email-checker-answer'
import { HtmlEmailCheckerViews } from '@/components/site/tools/html-email-checker-views'
import { useSiteToolHtmlEmailChecker } from '@/hooks/use-site-tool-html-email-checker'
import { SITE_TOOL_EMAIL_SOURCE_CLASS } from '@/constants/site-tool-email'
import { EmailSource } from '@/components/site/tools/email-source'
import { FileDropZone } from '@repo/ui/components/file-drop-zone'
import { SiteToolPanes } from '@/components/site/site-tool-panes'
import { SiteToolPane } from '@/components/site/site-tool-pane'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'

export function HtmlEmailChecker() {
  const state = useSiteToolHtmlEmailChecker()
  const { report, error, text } = state

  return (
    <>
      <FileDropZone
        paste
        onFiles={state.onFiles}
        title={m['site.tools.htmlEmailChecker.dropTitle']()}
        hint={m['site.tools.htmlEmailChecker.dropHint']()}
      >
        <SiteToolPanes>
          <SiteToolPane
            title={m['site.tools.htmlEmailChecker.inTitle']()}
            actions={
              text || error ? (
                <Button type="button" variant="ghost" size="sm" onClick={state.onClear}>
                  {m['site.tools.htmlEmailChecker.clear']()}
                </Button>
              ) : null
            }
          >
            <div className={SITE_TOOL_EMAIL_SOURCE_CLASS}>
              <EmailSource
                title={m['site.tools.htmlEmailChecker.dropTitle']()}
                hint={m['site.tools.htmlEmailChecker.dropHint']()}
                choose={m['site.tools.htmlEmailChecker.choose']()}
                accept={HTML_CHECKER_ACCEPT}
                label={m['site.tools.htmlEmailChecker.pasteLabel']()}
                placeholder={m['site.tools.htmlEmailChecker.pastePlaceholder']()}
                note={m['site.tools.htmlEmailChecker.limit']()}
                value={text}
                examples={HTML_CHECKER_EXAMPLES.map(({ id, label }) => ({ id, label: label() }))}
                fieldRef={state.field}
                onText={state.onText}
                onFiles={state.onFiles}
                onExample={state.onExample}
              />
            </div>
          </SiteToolPane>
          <SiteToolPane title={m['site.tools.htmlEmailChecker.outTitle']()}>
            <HtmlEmailCheckerAnswer state={state} />
          </SiteToolPane>
        </SiteToolPanes>
      </FileDropZone>
      {report ? <HtmlEmailCheckerViews report={report} onShow={state.onShow} /> : null}
    </>
  )
}

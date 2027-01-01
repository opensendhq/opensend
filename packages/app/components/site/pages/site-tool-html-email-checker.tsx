import { SiteToolPage } from '@/components/site/site-tool-page'
import { HtmlEmailChecker } from '@/components/site/tools/html-email-checker'
import { HtmlEmailCheckerReference } from '@/components/site/tools/html-email-checker-reference'
import { SITE_TOOL_HTML_EMAIL_CHECKER_COPY } from '@/constants/site-tool-html-email-checker'

export function SiteToolHtmlEmailChecker() {
  return (
    <SiteToolPage
      copy={SITE_TOOL_HTML_EMAIL_CHECKER_COPY}
      reference={<HtmlEmailCheckerReference />}
    >
      <HtmlEmailChecker />
    </SiteToolPage>
  )
}

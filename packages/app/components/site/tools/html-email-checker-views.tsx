import { SiteToolWide } from '@/components/site/site-tool-wide'
import { EmailView } from '@/components/site/tools/email-view'
import { HtmlEmailCheckerApps } from '@/components/site/tools/html-email-checker-apps'
import { HtmlEmailCheckerLinks } from '@/components/site/tools/html-email-checker-links'
import { HtmlEmailCheckerPictures } from '@/components/site/tools/html-email-checker-pictures'
import { HtmlEmailCheckerText } from '@/components/site/tools/html-email-checker-text'
import {
  HTML_CHECKER_VIEWS,
  HTML_CHECKER_VIEW_ITEMS,
} from '@/constants/site-tool-html-email-checker'
import { emailPicturesBlocked } from '@/lib/site-tool-email'
import type { HtmlCheckerListProps } from '@/types/interfaces/site-tool-html-email-checker'
import type { HtmlCheckerView } from '@/types/types/site-tool-html-email-checker'
import { m } from '@repo/messages/paraglide/messages'
import { PageTabs, TabsContent } from '@repo/ui/components/page-tabs'
import { useState } from 'react'

export function HtmlEmailCheckerViews({ report, onShow }: HtmlCheckerListProps) {
  const [view, setView] = useState<HtmlCheckerView>(HTML_CHECKER_VIEWS.APPS)

  return (
    <SiteToolWide title={m['site.tools.htmlEmailChecker.viewsTitle']()}>
      <PageTabs
        items={HTML_CHECKER_VIEW_ITEMS}
        value={view}
        onValueChange={setView}
        aria-label={m['site.tools.htmlEmailChecker.views']()}
        className="grid grid-cols-1 gap-6"
      >
        <TabsContent value={HTML_CHECKER_VIEWS.APPS} className="mt-0 min-w-0">
          <HtmlEmailCheckerApps uses={report.features} onShow={onShow} />
        </TabsContent>
        <TabsContent value={HTML_CHECKER_VIEWS.PREVIEW} className="mt-0 min-w-0">
          <EmailView html={report.scan.html} blocked={emailPicturesBlocked(report.scan)} />
        </TabsContent>
        <TabsContent value={HTML_CHECKER_VIEWS.TEXT} className="mt-0 min-w-0">
          <HtmlEmailCheckerText report={report} />
        </TabsContent>
        <TabsContent value={HTML_CHECKER_VIEWS.LINKS} className="mt-0 min-w-0">
          <HtmlEmailCheckerLinks report={report} onShow={onShow} />
        </TabsContent>
        <TabsContent value={HTML_CHECKER_VIEWS.PICTURES} className="mt-0 min-w-0">
          <HtmlEmailCheckerPictures report={report} onShow={onShow} />
        </TabsContent>
      </PageTabs>
    </SiteToolWide>
  )
}

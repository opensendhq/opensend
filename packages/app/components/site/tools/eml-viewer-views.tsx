import { EML_VIEWER_VIEWS, EML_VIEWER_VIEW_ITEMS } from '@/constants/site-tool-eml-viewer'
import type { EmlViewerViewsProps } from '@/types/interfaces/site-tool-eml-viewer'
import { EmlViewerMessage } from '@/components/site/tools/eml-viewer-message'
import { EmlViewerHeaders } from '@/components/site/tools/eml-viewer-headers'
import { EmlViewerSource } from '@/components/site/tools/eml-viewer-source'
import { EmlViewerRoute } from '@/components/site/tools/eml-viewer-route'
import { EmlViewerFiles } from '@/components/site/tools/eml-viewer-files'
import { EmlViewerText } from '@/components/site/tools/eml-viewer-text'
import { EmlViewerBack } from '@/components/site/tools/eml-viewer-back'
import type { EmlViewerView } from '@/types/types/site-tool-eml-viewer'
import { PageTabs, TabsContent } from '@repo/ui/components/page-tabs'
import { SiteToolWide } from '@/components/site/site-tool-wide'
import { m } from '@repo/messages/paraglide/messages'
import { useState } from 'react'

export function EmlViewerViews({ report, name, inner, onOpen, onBack }: EmlViewerViewsProps) {
  const [view, setView] = useState<EmlViewerView>(EML_VIEWER_VIEWS.MESSAGE)
  const { message } = report

  return (
    <SiteToolWide
      title={m['site.tools.emlViewer.viewsTitle']()}
      line={inner ? m['site.tools.emlViewer.inside']({ name: inner }) : undefined}
      actions={inner ? <EmlViewerBack onBack={onBack} /> : null}
    >
      <PageTabs
        items={EML_VIEWER_VIEW_ITEMS}
        value={view}
        onValueChange={setView}
        aria-label={m['site.tools.emlViewer.views']()}
        className="grid grid-cols-1 gap-6"
      >
        <TabsContent value={EML_VIEWER_VIEWS.MESSAGE} className="mt-0 min-w-0">
          <EmlViewerMessage report={report} />
        </TabsContent>
        <TabsContent value={EML_VIEWER_VIEWS.TEXT} className="mt-0 min-w-0">
          <EmlViewerText report={report} />
        </TabsContent>
        <TabsContent value={EML_VIEWER_VIEWS.FILES} className="mt-0 min-w-0">
          <EmlViewerFiles files={message.files} onOpen={onOpen} />
        </TabsContent>
        <TabsContent value={EML_VIEWER_VIEWS.HEADERS} className="mt-0 min-w-0">
          <EmlViewerHeaders headers={message.headers} checks={message.checks} />
        </TabsContent>
        <TabsContent value={EML_VIEWER_VIEWS.ROUTE} className="mt-0 min-w-0">
          <EmlViewerRoute hops={message.hops} />
        </TabsContent>
        <TabsContent value={EML_VIEWER_VIEWS.SOURCE} className="mt-0 min-w-0">
          <EmlViewerSource message={message} name={name} />
        </TabsContent>
      </PageTabs>
    </SiteToolWide>
  )
}

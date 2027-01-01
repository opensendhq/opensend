import { EmlViewerReference } from '@/components/site/tools/eml-viewer-reference'
import { SITE_TOOL_EML_VIEWER_COPY } from '@/constants/site-tool-eml-viewer'
import { SiteToolPage } from '@/components/site/site-tool-page'
import { EmlViewer } from '@/components/site/tools/eml-viewer'

export function SiteToolEmlViewer() {
  return (
    <SiteToolPage copy={SITE_TOOL_EML_VIEWER_COPY} reference={<EmlViewerReference />}>
      <EmlViewer />
    </SiteToolPage>
  )
}

import {
  EML_VIEWER_RESULTS_URL,
  emlViewerResultsHead,
  emlViewerResultsRows,
} from '@/constants/site-tool-eml-viewer-reference'
import { SiteToolReference } from '@/components/site/site-tool-reference'
import { EmlViewerSave } from '@/components/site/tools/eml-viewer-save'
import { m } from '@repo/messages/paraglide/messages'
import { ShieldCheck } from '@phosphor-icons/react'

export function EmlViewerReference() {
  return (
    <>
      <EmlViewerSave />
      <SiteToolReference
        code
        icon={ShieldCheck}
        label={m['site.tools.emlViewer.resultsTag']()}
        lead={m['site.tools.emlViewer.resultsLead']()}
        rest={m['site.tools.emlViewer.resultsRest']()}
        source={{
          to: EML_VIEWER_RESULTS_URL,
          label: m['site.tools.emlViewer.resultsSource'](),
        }}
        table={m['site.tools.emlViewer.resultsTable']()}
        head={emlViewerResultsHead()}
        rows={emlViewerResultsRows()}
      />
    </>
  )
}

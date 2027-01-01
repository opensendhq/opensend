import {
  SITE_TOOL_DMARC_DISPOSITION_BADGES,
  SITE_TOOL_DMARC_DISPOSITIONS,
  SITE_TOOL_DMARC_REASON_CLASS,
} from '@/constants/site-tool-dmarc-report-viewer'
import { dmarcReasonsText } from '@/lib/dmarc-rows'
import type { SiteToolDmarcTreatmentProps } from '@/types/interfaces/site-tool-dmarc-report-viewer'
import { Badge } from '@repo/ui/components/badge'

export function DmarcReportViewerTreatment({ row }: SiteToolDmarcTreatmentProps) {
  const reasons = dmarcReasonsText(row)

  return (
    <div className="grid justify-items-start gap-1">
      <Badge variant={SITE_TOOL_DMARC_DISPOSITION_BADGES[row.disposition]}>
        {SITE_TOOL_DMARC_DISPOSITIONS[row.disposition]()}
      </Badge>
      {reasons ? <span className={SITE_TOOL_DMARC_REASON_CLASS}>{reasons}</span> : null}
    </div>
  )
}

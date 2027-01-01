import {
  SITE_TOOL_DMARC_CHECK_BADGES,
  SITE_TOOL_DMARC_DETAIL_CLASS,
} from '@/constants/site-tool-dmarc-report-viewer'
import { dmarcCheckDetail, dmarcCheckLabel } from '@/lib/dmarc-rows'
import { dmarcNumber } from '@/lib/dmarc-text'
import type { SiteToolDmarcCheckProps } from '@/types/interfaces/site-tool-dmarc-report-viewer'
import { m } from '@repo/messages/paraglide/messages'
import { Badge } from '@repo/ui/components/badge'

export function DmarcReportViewerCheck({ check, signature }: SiteToolDmarcCheckProps) {
  const detail = dmarcCheckDetail(check, signature)

  return (
    <div className="grid justify-items-start gap-1">
      <Badge variant={SITE_TOOL_DMARC_CHECK_BADGES[check.state]}>
        {dmarcCheckLabel(check, signature)}
      </Badge>
      {detail ? (
        <span className={SITE_TOOL_DMARC_DETAIL_CLASS}>{detail}</span>
      ) : null}
      {check.others > 0 ? (
        <span className="text-muted-foreground text-xs">
          {m['site.tools.dmarcReportViewer.sources.others']({ count: dmarcNumber(check.others) })}
        </span>
      ) : null}
    </div>
  )
}

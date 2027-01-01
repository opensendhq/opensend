import { SiteToolCode } from '@/components/site/site-tool-code'
import {
  siteToolDmarcHostCommand,
  siteToolDmarcOwnerCommand,
} from '@/constants/site-tool-dmarc-report-viewer'
import type { SiteToolDmarcLookupProps } from '@/types/interfaces/site-tool-dmarc-report-viewer'
import { m } from '@repo/messages/paraglide/messages'

export function DmarcReportViewerLookup({ address }: SiteToolDmarcLookupProps) {
  return (
    <div className="grid gap-4">
      <div>
        <h3 className="text-foreground text-sm font-medium leading-5">
          {m['site.tools.dmarcReportViewer.sources.lookupTitle']()}
        </h3>
        <p className="text-muted-foreground mt-1 max-w-[72ch] text-[13px] leading-5">
          {m['site.tools.dmarcReportViewer.sources.lookupLine']()}
        </p>
      </div>
      <div className="grid min-w-0 gap-4 md:grid-cols-2">
        <SiteToolCode
          name={m['site.tools.dmarcReportViewer.sources.lookupHost']()}
          code={siteToolDmarcHostCommand(address)}
        />
        <SiteToolCode
          name={m['site.tools.dmarcReportViewer.sources.lookupOwner']()}
          code={siteToolDmarcOwnerCommand(address)}
        />
      </div>
    </div>
  )
}

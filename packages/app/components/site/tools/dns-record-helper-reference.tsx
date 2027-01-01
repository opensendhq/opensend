import {
  DNS_HELPER_RFC_URL,
  dnsHelperProvidersHead,
  dnsHelperProvidersRest,
  dnsHelperProvidersRows,
  dnsHelperSpfHead,
  dnsHelperSpfRows,
} from '@/constants/site-tool-dns-record-helper'
import { SiteToolReference } from '@/components/site/site-tool-reference'
import { HomepageSection } from '@/components/homepage/homepage-section'
import { ResponsiveTable } from '@repo/ui/components/responsive-table'
import { ListNumbers, Signpost } from '@phosphor-icons/react'
import { SiteIntro } from '@/components/site/site-intro'
import { DocsText } from '@/components/docs/docs-text'
import { m } from '@repo/messages/paraglide/messages'

export function DnsRecordHelperReference() {
  return (
    <>
      <HomepageSection className="bg-border grid grid-cols-1 gap-px">
        <SiteIntro
          icon={Signpost}
          label={m['site.tools.dnsRecordHelper.providersTag']()}
          lead={m['site.tools.dnsRecordHelper.providersLead']()}
          rest={dnsHelperProvidersRest()}
        />
        <div className="text-muted-foreground min-w-0">
          <ResponsiveTable
            flush
            wide
            label={m['site.tools.dnsRecordHelper.providersTable']()}
            head={dnsHelperProvidersHead()}
            rows={dnsHelperProvidersRows()}
            cell={(value) => <DocsText text={value} />}
          />
        </div>
      </HomepageSection>
      <SiteToolReference
        code
        icon={ListNumbers}
        label={m['site.tools.dnsRecordHelper.spfTag']()}
        lead={m['site.tools.dnsRecordHelper.spfLead']()}
        rest={m['site.tools.dnsRecordHelper.spfRest']()}
        source={{ to: DNS_HELPER_RFC_URL, label: m['site.tools.dnsRecordHelper.spfSource']() }}
        table={m['site.tools.dnsRecordHelper.spfTable']()}
        head={dnsHelperSpfHead()}
        rows={dnsHelperSpfRows()}
      />
    </>
  )
}

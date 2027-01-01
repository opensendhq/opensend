import { DnsRecordHelperInputs } from '@/components/site/tools/dns-record-helper-inputs'
import { DnsRecordHelperAnswer } from '@/components/site/tools/dns-record-helper-answer'
import { DnsRecordHelperTerms } from '@/components/site/tools/dns-record-helper-terms'
import { useSiteToolDnsRecordHelper } from '@/hooks/use-site-tool-dns-record-helper'
import { SiteToolPanes } from '@/components/site/site-tool-panes'
import { SiteToolPane } from '@/components/site/site-tool-pane'
import { m } from '@repo/messages/paraglide/messages'
import { Button } from '@repo/ui/components/button'

export function DnsRecordHelper() {
  const tool = useSiteToolDnsRecordHelper()
  const merged = tool.reading.held.length > 0 ? tool.answer?.spf : null

  return (
    <>
      <SiteToolPanes>
        <SiteToolPane
          title={m['site.tools.dnsRecordHelper.inputPane']()}
          actions={
            tool.begun ? (
              <Button type="button" variant="ghost" size="sm" onClick={tool.clear}>
                {m['site.tools.dnsRecordHelper.clear']()}
              </Button>
            ) : null
          }
        >
          <DnsRecordHelperInputs tool={tool} />
        </SiteToolPane>
        <SiteToolPane title={m['site.tools.dnsRecordHelper.answerPane']()}>
          <DnsRecordHelperAnswer tool={tool} />
        </SiteToolPane>
      </SiteToolPanes>
      {merged ? <DnsRecordHelperTerms spf={merged} /> : null}
    </>
  )
}

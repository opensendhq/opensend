import { DnsRecordHelperReference } from '@/components/site/tools/dns-record-helper-reference'
import { SITE_TOOL_DNS_RECORD_HELPER_COPY } from '@/constants/site-tool-dns-record-helper'
import { DnsRecordHelper } from '@/components/site/tools/dns-record-helper'
import { SiteToolPage } from '@/components/site/site-tool-page'

export function SiteToolDnsRecordHelper() {
  return (
    <SiteToolPage copy={SITE_TOOL_DNS_RECORD_HELPER_COPY} reference={<DnsRecordHelperReference />}>
      <DnsRecordHelper />
    </SiteToolPage>
  )
}

import { DNS_OVHCLOUD } from '@/constants/dns-providers-registrars'
import { DOCS_TEXT, docsCode, docsText } from '@/constants/docs'
import { docsDnsGuide } from '@/constants/docs-dns'
import { DOCS_DNS_HEADS_REGISTRARS } from '@/constants/docs-dns-heads-registrars'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_DNS_OVHCLOUD: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_REGISTRARS.ovhcloud,
  DNS_OVHCLOUD,
  {
    open: [
      'Log in to OVHcloud, go to Web Cloud, Domains & DNS, Portfolio and select the domain.',
      'Open the DNS Zone tab and click Create a record above the table.',
      'Open the Type list and take TXT from the Text fields, or MX.',
      'Fill in Subdomain and the value, compare the Record preview and click Add.',
    ],
    typing: [
      'A finished value belongs in TXT. The entries SPF, DKIM and DMARC in the same list build a value from single answers, and OVHcloud itself says to take TXT when your service gave you the whole string.',
      'The Record preview is the line as it will stand in the zone. Type `mx.example.net` for MX, and the final dot appears there by itself.',
      'Compare the end of a long DKIM key with the preview. One help page limits a TXT record to 255 characters, another pastes a key of 2048 bits in one piece. If yours arrives cut, `More actions`, `Modify zone` has no such limit.',
      'TTL can stay on Default.',
    ],
    quirks: [
      docsText(
        'An SPF record can hide in this zone. OVHcloud lists it under TXT or under SPF, and the filter of the table shows one type at a time. Filter by TXT and then by SPF before you decide that there is none, since a name can have only one (<dns>the rule for SPF</dns>).',
      ),
      docsText(
        'The one you find may be for the mailboxes of OVHcloud: `v=spf1 include:mx.ovh.com ~all`, with `mx.ovh.ca` instead outside Europe and Africa. While you use such a mailbox, add your service to that record:',
      ),
      docsCode(DOCS_TEXT, 'v=spf1 include:mx.ovh.com include:spf.example.net ~all'),
      docsText(
        'The SPF form opens with a tick at Include OVH email servers. Without a mailbox there, you would allow servers that never send for you.',
      ),
      docsText(
        'The DMARC form writes to `_dmarc` and to no other name. For `mail.example.com` take TXT and the Subdomain `_dmarc.mail`. Its field Percentage of filtered messages sets the tag `pct`, which <ovPct>RFC 9989</ovPct> has taken out of DMARC.',
      ),
      docsText(
        'If mail of the domain runs through OVHcloud, its MX records go from `mx0.mail.ovh.net` to `mx4.mail.ovh.net`, or end in `.ca`. Change them with `⋮` and Modify. A new record beside them only joins them, and the form itself warns that mail can get lost here.',
      ),
      docsText(
        'The Overview tab shows under DNS configuration which servers the domain uses. If that is the name of your own VPS together with `sdns2.ovh.net`, the zone is on that machine, and what you add in the DNS Zone tab has no effect.',
      ),
    ],
    trouble: [
      {
        sign: 'The domain has no DNS zone in your account',
        fix: 'Another OVHcloud account probably manages it, such as that of your web agency or of a former contact. They can change the zone for you or hand it over.',
      },
      {
        sign: '`dig` prints nothing for a record you see in the table',
        fix: 'Each domain has its own pair of servers. Take the two from the Overview tab, such as `dns200.anycast.me`, and ask one of them.',
      },
      {
        sign: 'MX leads to `mx.example.net.example.com`',
        fix: 'The record was written in text mode without a final dot. Only the form adds it.',
      },
      {
        sign: 'You deleted more than you wanted',
        fix: 'The card My DNS zone history at the foot of the tab keeps older versions, and each can be restored. Any change can take 24 hours to spread.',
      },
    ],
    sources: [
      '<ovTxt>How to add a DNS TXT record</ovTxt> and <ovEdit>Editing an OVHcloud DNS zone</ovEdit>',
      'Email security with an <ovSpf>SPF record</ovSpf>, a <ovDkim>DKIM record</ovDkim> and a <ovDmarc>DMARC record</ovDmarc>: the three forms, and when to use TXT',
      '<ovMx>Configure an MX record</ovMx>: the servers of OVHcloud and the warning',
      '<ovTypes>Everything you need to know about DNS records</ovTypes>: the 255 characters',
    ],
    links: {
      ovTxt: DNS_OVHCLOUD.source,
      ovEdit: 'https://docs.ovhcloud.com/en/guides/web-cloud/domains/dns-zone-edit',
      ovSpf: 'https://docs.ovhcloud.com/en/guides/web-cloud/domains/dns-zone-spf',
      ovDkim: 'https://docs.ovhcloud.com/en/guides/web-cloud/domains/dns-zone-dkim',
      ovDmarc: 'https://docs.ovhcloud.com/en/guides/web-cloud/domains/dns-zone-dmarc',
      ovMx: 'https://docs.ovhcloud.com/en/guides/web-cloud/domains/dns-zone-mx',
      ovTypes: 'https://docs.ovhcloud.com/en/guides/web-cloud/domains/dns-zone-records',
      ovPct: 'https://www.rfc-editor.org/rfc/rfc9989.html',
    },
  },
)

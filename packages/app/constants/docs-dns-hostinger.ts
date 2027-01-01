import { DNS_HOSTINGER } from '@/constants/dns-providers-registrars'
import { DOCS_TEXT, docsCode, docsText } from '@/constants/docs'
import { docsDnsGuide } from '@/constants/docs-dns'
import { DOCS_DNS_HEADS_REGISTRARS } from '@/constants/docs-dns-heads-registrars'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_DNS_HOSTINGER: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_REGISTRARS.hostinger,
  DNS_HOSTINGER,
  {
    open: [
      'In the left sidebar of the Hostinger dashboard choose Domains, then DNS, and select the domain.',
      'Read the name servers at the top of the DNS records tab. They should end in `dns-parking.com`.',
      'In the card Manage DNS records choose the Type and fill in Name, the value and the TTL.',
      'Click Add Record, or first Add more records if you want to enter several.',
    ],
    opened: [
      docsText(
        'A domain bought at another company is listed under External domains. If you have web hosting, the same editor also opens under Websites, Manage site, Advanced, DNS Zone Editor.',
      ),
    ],
    typing: [
      'The third field changes its name with the type: TXT value for TXT, Mail server for MX, which also gets a Priority.',
      'TTL starts at 14400 seconds. A wrong value can stay in caches for those four hours, so read it once more before you save.',
      'In the list below the card, what you typed as the value stands under Content.',
    ],
    quirks: [
      docsText(
        'Hostinger opens its editor for a domain that does not use its name servers, and it saves what you add. The changes wait until the domain points to Hostinger. So your list looks finished, and your service finds nothing for hours. The name servers at the top of the tab tell you whether that is your case.',
      ),
      docsText(
        'Pointing a domain to Hostinger sets its mail up for Hostinger Email, with MX records for `mx1.hostinger.com` and `mx2.hostinger.com`. If your mailboxes are at another company, enter their MX records here right after the move, or new mail goes to the wrong place.',
      ),
      docsText(
        'An SPF record is there from the start. Edit it with the pencil instead of adding yours, so that one line holds both:',
      ),
      docsCode(DOCS_TEXT, 'v=spf1 include:_spf.mail.hostinger.com include:spf.example.net ~all'),
      docsText(
        'A subdomain you added as a website of its own can have a separate zone. That happens when the main domain has none at Hostinger. If `mail.example.com` is such a website, its records go into that zone.',
      ),
      docsText(
        'Import asks for Append or Replace. Replace removes every record in the zone, your DKIM keys included. The tab DNS history has the earlier versions, and Restore brings one back.',
      ),
    ],
    trouble: [
      {
        sign: '`dig` finds nothing, and the record is in the list',
        fix: 'Every domain has its own pair of name servers, and `ns1.dns-parking.com` may not know yours. Use the two from the top of the tab. If they belong to another company, add the record there.',
      },
      {
        sign: 'You see Transfer / Check guide instead of records',
        fix: 'Hostinger has no zone for the domain yet. Nothing can be prepared before the domain points there.',
      },
      {
        sign: 'SPF fails since you added your service',
        fix: 'The default record is still beside yours, and Hostinger allows one. Merge them as shown above.',
      },
      {
        sign: 'Your records are gone after Reset DNS Records',
        fix: 'That button goes back to the default records. Restore the version before it under DNS history.',
      },
    ],
    sources: [
      '<hgManage>How to manage DNS records</hgManage> and <hgEditor>How to use the DNS zone editor</hgEditor>',
      '<hgTxt>TXT records</hgTxt>, <hgMx>MX records</hgMx> and <hgSpf>the SPF record for Hostinger Email</hgSpf>',
      '<hgPoint>How to point a domain to Hostinger</hgPoint>: what happens to your mail records',
      '<hgPairs>DNS in the Hostinger docs</hgPairs>: a pair of name servers for each domain',
    ],
    links: {
      hgManage: DNS_HOSTINGER.source,
      hgEditor: 'https://www.hostinger.com/support/how-to-use-hostingers-dns-zone-editor/',
      hgTxt: 'https://www.hostinger.com/support/1583664-how-to-manage-txt-records-at-hostinger/',
      hgMx: 'https://www.hostinger.com/support/4443666-how-to-manage-mx-records-at-hostinger/',
      hgSpf:
        'https://www.hostinger.com/support/1583673-what-is-the-spf-record-for-hostinger-email/',
      hgPoint: 'https://www.hostinger.com/support/1863967-how-to-point-a-domain-to-hostinger/',
      hgPairs: 'https://docs.hostinger.com/domains/dns',
    },
  },
)

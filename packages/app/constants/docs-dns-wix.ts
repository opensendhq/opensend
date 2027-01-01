import { DNS_WIX } from '@/constants/dns-providers-registrars'
import { docsText } from '@/constants/docs'
import { docsDnsGuide } from '@/constants/docs-dns'
import { DOCS_DNS_HEADS_REGISTRARS } from '@/constants/docs-dns-heads-registrars'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_DNS_WIX: DocsPage = docsDnsGuide(DOCS_DNS_HEADS_REGISTRARS.wix, DNS_WIX, {
  open: [
    'Go to Domains in your Wix account and click the Domain Actions icon next to the domain.',
    'Select Manage DNS Records.',
    'For DKIM, SPF and DMARC scroll to TXT (Text) and click + Add Record.',
    'For MX on a subdomain scroll to Other MX records and click + Add Record there.',
    'Click Save, then Save Changes in the message that follows.',
  ],
  opened: [
    docsText(
      'MX records of the domain itself have another entry in the Domain Actions menu: Edit MX Records. If your service is not in its list, choose Other, type the server into Points to and use + Add Another for the next.',
    ),
  ],
  typing: [
    'Leave Host name blank where your service prints an `@`.',
    'SPF goes into the TXT section as well. Wix advises that, because not every platform uses the SPF record type any more.',
    'With several MX records, enter the one with the lowest priority first. Wix needs the right order, and the numbers may differ from those your service prints.',
    'DKIM keys may have 1024 or 2048 bits. TTL is preset to 1 Hour, and Wix advises to leave it.',
  ],
  quirks: [
    docsText(
      'First find out how the domain is connected to Wix. With pointing, its DNS has stayed at the company you bought it from, and no mail server asks Wix for anything. Only a domain bought at Wix, or connected by name servers, is edited here. The two are easy to mix up, because the website works with both.',
    ),
    docsText(
      'The domain itself has one mail provider at a time. Connect another, and Wix deletes all MX records it has, with the other records it had added for the old provider. SPF values of yours stay. So check them afterwards for a service you no longer use.',
    ),
    docsText(
      'Two pages of the Wix help still say that email on a subdomain is not possible. It is now, through Other MX records. Your sending service can receive on `mail.example.com`, and the mailboxes of the domain are not touched.',
    ),
    docsText(
      'Newsletters sent with Wix can occupy `_dmarc`. To authenticate your domain, Wix has you add CNAME records, and the one it calls CNAME 5 sets up DMARC. Your own TXT record cannot stand on a name that has a CNAME (<wxAlias>RFC 2181</wxAlias>), so it is one or the other. For a domain bought at Wix this starts by itself.',
    ),
  ],
  trouble: [
    {
      sign: '"Hostname already in use"',
      fix: 'Another record has this name, perhaps in another section. `www` is reserved for your Wix site, so ask your service for a different one.',
    },
    {
      sign: '`dig` prints nothing for a record you saved',
      fix: 'Wix gives out different pairs of name servers, and `ns1.wixdns.net` does not answer for all domains. Take yours from the domains page in Wix.',
    },
    {
      sign: 'None of your records at Wix has any effect',
      fix: 'The domain is connected by pointing or uses custom name servers. Add the records at the company that runs its DNS.',
    },
    {
      sign: 'Your service has been waiting since yesterday',
      fix: 'Wix allows up to 48 hours. After that, compare the Host name: your domain does not belong in it.',
    },
  ],
  sources: [
    '<wxManage>Managing DNS records</wxManage>, <wxTxt>TXT records</wxTxt>, <wxDkim>DKIM</wxDkim> and <wxSpf>SPF records</wxSpf>',
    '<wxMx>MX records</wxMx> and <wxOutside>email purchased outside of Wix</wxOutside>',
    '<wxSubdomain>Business email on a subdomain</wxSubdomain>: Other MX records',
    '<wxApi>Domain DNS in the API</wxApi>: one mail provider for a domain',
    '<wxWays>Pointing and name servers</wxWays> and <wxPairs>the name servers of Wix</wxPairs>',
    '<wxLetters>Authenticating your domain for email marketing</wxLetters>: CNAME 5',
  ],
  links: {
    wxManage: DNS_WIX.source,
    wxTxt:
      'https://support.wix.com/en/article/adding-or-updating-txt-records-in-your-wix-account',
    wxDkim: 'https://support.wix.com/en/article/adding-a-dkim-txt-record',
    wxSpf:
      'https://support.wix.com/en/article/adding-or-updating-spf-records-in-your-wix-account',
    wxMx: 'https://support.wix.com/en/article/adding-or-updating-mx-records-in-your-wix-account',
    wxOutside: 'https://support.wix.com/en/article/connecting-an-email-purchased-outside-of-wix',
    wxSubdomain:
      'https://support.wix.com/en/article/request-connecting-a-mailbox-to-a-subdomain',
    wxApi:
      'https://dev.wix.com/docs/api-reference/account-level/domains/domain-dns/introduction',
    wxWays:
      'https://support.wix.com/en/article/pointing-vs-name-servers-domain-connection-methods',
    wxPairs:
      'https://support.wix.com/en/article/connecting-your-godaddy-domain-to-the-wix-name-servers',
    wxLetters:
      'https://support.wix.com/en/article/email-marketing-authenticating-your-custom-email-domain',
    wxAlias: 'https://www.rfc-editor.org/rfc/rfc2181.html',
  },
})

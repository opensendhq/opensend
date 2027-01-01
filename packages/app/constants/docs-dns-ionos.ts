import { DNS_IONOS } from '@/constants/dns-providers-registrars'
import { DOCS_BASH, DOCS_TEXT, docsCode, docsText } from '@/constants/docs'
import { docsDnsGuide } from '@/constants/docs-dns'
import { DOCS_DNS_HEADS_REGISTRARS } from '@/constants/docs-dns-heads-registrars'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_DNS_IONOS: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_REGISTRARS.ionos,
  DNS_IONOS,
  {
    open: [
      'Log in to IONOS and go to Domains & SSL.',
      'Next to the domain, click the gear symbol under Actions and select DNS.',
      'Click Add Record and choose TXT or MX under Type.',
      'Fill in the fields and click Save.',
    ],
    typing: [
      'Type `_dmarc` as it is. IONOS creates that subdomain together with the record.',
      'For MX the mail server goes into Points to, and Host name takes `@` or a subdomain.',
      'TTL is optional and preset to 1 hour.',
    ],
    quirks: [
      docsText('Before you add a DMARC record, ask whether the name is free:'),
      docsCode(DOCS_BASH, 'dig +short CNAME _dmarc.example.com'),
      docsText(
        'If a host such as `dmarc.ionos.com` comes back, IONOS has put a CNAME there. A name with a CNAME can hold no other record (<ioAlias>RFC 2181</ioAlias>), so delete it first and add your TXT record after that. The help pages of IONOS do not mention this CNAME. We asked 117 domains on IONOS name servers on 1 January 2027, and 91 of them had it.',
      ),
      docsText(
        'The help calls `@` a wildcard that covers `www` and all subdomains. For TXT it is not. We asked 56 domains at IONOS with SPF on `@`, and none gave it out for a subdomain. So a record for `mail.example.com` needs `mail` in Host name.',
      ),
      docsText(
        'SPF is there as well. IONOS SPF is switched on for every domain hosted at IONOS, even though the page on default settings says a new domain has no TXT records. Find the one on `@` and add your service to it:',
      ),
      docsCode(DOCS_TEXT, 'v=spf1 include:_spf-us.ionos.com include:spf.example.net ~all'),
      docsText(
        'Your first part can read differently, because `_spf-us` is from the American help pages. Keep what you find. Add Record also offers IONOS SPF (TXT), which writes the servers of IONOS into an SPF record that exists already.',
      ),
      docsText(
        'Three CNAME records carry DKIM for IONOS mailboxes: `s1-ionos`, `s2-ionos` and `s42582890`, each followed by `._domainkey`. The key of your sending service has another name, so leave these alone and add yours.',
      ),
      docsText(
        'The usual mail servers are `mx00.ionos.com` and `mx01.ionos.com`. Look at them before mail moves to another company: an MX record that belongs to a service of IONOS has to be deactivated first.',
      ),
    ],
    trouble: [
      {
        sign: 'Your DMARC policy never shows, only `p=none`',
        fix: 'The answer comes through the CNAME. Delete it, then save your own TXT record.',
      },
      {
        sign: 'SPF names servers you did not type',
        fix: 'That is IONOS SPF. Leave it in while you send from a mailbox at IONOS.',
      },
      {
        sign: 'Your record is on the DNS page, and `dig` does not know it',
        fix: 'Check the name servers of the domain. At IONOS they look like `ns1045.ui-dns.com`, with `ui-dns.org`, `ui-dns.de` and `ui-dns.biz` as the other endings.',
      },
      {
        sign: 'The change is a few minutes old',
        fix: 'IONOS gives it up to an hour outside its own network, and 48 hours when you switch IONOS SPF on.',
      },
    ],
    sources: [
      '<ioTxt>Managing TXT records</ioTxt> and <ioDmarc>Configuring a DMARC record</ioDmarc>',
      '<ioSpf>Using IONOS SPF</ioSpf> and <ioDkim>Email authentication with DKIM</ioDkim>: what is on by default',
      '<ioMx>Using a domain with another provider\'s mail servers</ioMx>',
      '<ioDefaults>Default DNS settings</ioDefaults> and <ioServers>required name servers</ioServers>',
      'The two counts: what the name servers of IONOS answered on 1 January 2027',
    ],
    links: {
      ioTxt: DNS_IONOS.source,
      ioDmarc:
        'https://www.ionos.com/help/domains/configuring-mail-servers-and-other-related-records/configuring-a-dmarc-record-for-a-domain/',
      ioSpf:
        'https://www.ionos.com/help/domains/configuring-mail-servers-and-other-related-records/using-ionos-spf-to-improve-email-delivery/',
      ioDkim:
        'https://www.ionos.com/help/domains/configuring-mail-servers-and-other-related-records/email-authentication-with-dkim/',
      ioMx: 'https://www.ionos.com/help/domains/configuring-mail-servers-and-other-related-records/using-a-domain-with-another-providers-mail-servers-editing-mx-records/',
      ioDefaults:
        'https://www.ionos.com/help/domains/general-information-about-dns-settings/default-dns-settings-for-11-ionos-domains/',
      ioServers:
        'https://www.ionos.com/help/wordpress/use-of-wordpress/required-name-servers-for-connecting-external-domains-to-ionos-wordpress/',
      ioAlias: 'https://www.rfc-editor.org/rfc/rfc2181.html',
    },
  },
)

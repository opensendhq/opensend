import { DOCS_DNS_HEADS_CLOUDS } from '@/constants/docs-dns-heads-clouds'
import { DNS_CLOUDFLARE } from '@/constants/dns-providers-clouds'
import { DOCS_BASH, docsCode, docsText } from '@/constants/docs'
import type { DocsPage } from '@/types/interfaces/docs'
import { docsDnsGuide } from '@/constants/docs-dns'

export const DOCS_PAGE_DNS_CLOUDFLARE: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_CLOUDS.cloudflare,
  DNS_CLOUDFLARE,
  {
    open: [
      'Open your domain in the Cloudflare dashboard and choose DNS, then Records.',
      'Select Add record.',
      'Choose the Type: TXT for DKIM, SPF and DMARC, or MX to receive mail.',
      'Fill in the fields, leave TTL on Auto and select Save.',
    ],
    opened: [
      docsText(
        'Did a hosting company bring the domain to Cloudflare for you? Then its records are changed at that company, and not in a Cloudflare account of your own.',
      ),
      docsText('In a terminal, `cf`, the command of Cloudflare, does the same:'),
      docsCode(
        DOCS_BASH,
        `npm install --global cf
cf auth login
cf dns records create --zone example.com --body '{"type":"TXT","name":"key1._domainkey.mail","content":"p=MIGfMA0..."}'
cf dns records create --zone example.com --body '{"type":"MX","name":"mail","content":"mx.example.net","priority":10}'`,
      ),
    ],
    typing: [
      'The box for the value changes its label with the type: Content for TXT, Mail server for MX, Target for CNAME.',
      'Leave quotation marks out. Cloudflare puts them around a TXT value that is saved without any.',
      'Paste a long DKIM key in one piece. A quote, a space and a quote can show up in the middle of it later. Cloudflare calls that expected: it is where one string of 255 characters ends and the next begins.',
      'Auto is a TTL of five minutes, so a corrected value is seen soon.',
    ],
    quirks: [
      docsText(
        'A CNAME for DKIM fails while the proxy is on. Some sending services publish their key through CNAME records, and a proxied one answers with addresses of Cloudflare, so the service finds no key. Set Proxy status to DNS only for every CNAME your service gives you. TXT and MX records never go through the proxy.',
      ),
      docsText(
        'CNAME flattening does the same harm with the proxy off: it turns the CNAME into an A record. If it is on for all CNAME records of the domain, turn it off.',
      ),
      docsText(
        'Email Routing locks what it writes. While it forwards the mail of your domain, its MX, SPF and DKIM records are marked Locked and cannot be edited under DNS, Records. Go to Compute, Email Service, Email Routing, select the domain, open Settings and select Unlock beside the SPF record. Then add the `include` of your sending service next to `include:_spf.mx.cloudflare.net`, since a name has <dns>one SPF record</dns>. Unlocked, it still belongs to Email Routing: switch that off one day, and this record is deleted with your `include` in it.',
      ),
      docsText(
        'Email Sending, the other half of that service, publishes a DMARC record with `p=reject` if the domain has none. Mail you send through anybody else is then refused until it passes SPF or DKIM for your domain. Change the record to `p=none` for that time. Cloudflare does not change it back.',
      ),
      docsText(
        'You can fill a domain with records while it still says Pending Nameserver Update. Cloudflare answers for them, but nobody is sent there until your registrar lists the name servers from the Overview page. They can differ from those of your other domains, so copy them from there.',
      ),
    ],
    trouble: [
      {
        sign: 'Your service misses its CNAME, and `dig` answers with IP addresses',
        fix: 'The record is proxied or flattened. Set it to DNS only, then look at CNAME flattening.',
      },
      {
        sign: 'The MX answer names a host that starts with `_dc-mx`',
        fix: 'The MX points to a proxied name, and Cloudflare leads mail around its own proxy. Mail still arrives. To lose the extra name, give the mail server a name of its own whose A record is set to DNS only.',
      },
      {
        sign: 'Error `2008`, "Non-Cloudflare MX records exist"',
        fix: 'Email Routing does not start beside the MX records of another service. Receive with one of the two.',
      },
      {
        sign: 'A TXT value is refused over its quotation marks',
        fix: 'They do not pair up, as in `"these" ones"`. Take all of them out and save again.',
      },
    ],
    sources: [
      '<cfCreate>Manage DNS records</cfCreate>: the form and who may use it',
      '<cfMail>Set up email records</cfMail>: the fields of an MX record',
      '<cfTypes>DNS record types</cfTypes> and <cfFaq>FAQ</cfFaq>: quotation marks and long values',
      '<cfProxy>Proxy status</cfProxy>, <cfIssues>Email issues</cfIssues> and <cfExtra>Unexpected DNS records</cfExtra>: the proxy, flattening, `_dc-mx`',
      '<cfDomains>Domain configuration</cfDomains>: what Email Service writes, locks and unlocks',
      '<cfPending>Pending Nameserver Update</cfPending> and <cfCommand>the cf command</cfCommand>',
    ],
    links: {
      cfCreate: DNS_CLOUDFLARE.source,
      cfMail: 'https://developers.cloudflare.com/dns/manage-dns-records/how-to/email-records/',
      cfTypes:
        'https://developers.cloudflare.com/dns/manage-dns-records/reference/dns-record-types/',
      cfFaq: 'https://developers.cloudflare.com/dns/faq/',
      cfProxy: 'https://developers.cloudflare.com/dns/proxy-status/',
      cfIssues: 'https://developers.cloudflare.com/dns/troubleshooting/email-issues/',
      cfExtra:
        'https://developers.cloudflare.com/dns/manage-dns-records/troubleshooting/unexpected-dns-records/',
      cfDomains: 'https://developers.cloudflare.com/email-service/configuration/domains/',
      cfPending:
        'https://developers.cloudflare.com/dns/zone-setups/troubleshooting/pending-nameservers/',
      cfCommand: 'https://developers.cloudflare.com/cf/get-started/resources/',
    },
  },
)

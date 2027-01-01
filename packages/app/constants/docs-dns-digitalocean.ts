import { DOCS_DNS_HEADS_CLOUDS } from '@/constants/docs-dns-heads-clouds'
import { DNS_DIGITALOCEAN } from '@/constants/dns-providers-clouds'
import { DOCS_BASH, docsCode, docsText } from '@/constants/docs'
import type { DocsPage } from '@/types/interfaces/docs'
import { docsDnsGuide } from '@/constants/docs-dns'

export const DOCS_PAGE_DNS_DIGITALOCEAN: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_CLOUDS.digitalocean,
  DNS_DIGITALOCEAN,
  {
    open: [
      'Open Networking in the DigitalOcean control panel and click the Domains tab.',
      'Click your domain, then Create a record.',
      'Select TXT or MX and fill in the fields.',
      'Click Create Record. A wrong one is corrected with Edit record in the `…` menu of its row.',
    ],
    opened: [
      docsText(
        '`doctl` does the same from a terminal, once `doctl auth init` has your API token. Without `--record-ttl` it takes 1800 seconds, and without `--record-priority` an MX record gets a 0:',
      ),
      docsCode(
        DOCS_BASH,
        `doctl compute domain records create example.com --record-type TXT --record-name key1._domainkey.mail --record-data "p=MIGfMA0..." --record-ttl 3600
doctl compute domain records create example.com --record-type MX --record-name mail --record-data mx.example.net. --record-priority 10 --record-ttl 3600`,
      ),
    ],
    typing: [
      'The form for MX has other labels than the one for TXT: the mail server goes into Mail providers mail server, the number into Priority. 1 is the most preferred.',
      'End a mail server with a dot. It tells DigitalOcean that the name is complete, and the API turns a host name without one down.',
      'SPF and DKIM have no entry of their own in the list of types. Both are TXT records here, and <dns>what each one does</dns> is another page.',
      'As the TTL, DigitalOcean calls 3600 reasonable for records you rarely touch, and 300 or 600 while you still change them. It accepts nothing under 30.',
    ],
    quirks: [
      docsText(
        'A new mail record can take a website down. Say `*.example.com` leads every subdomain to your server. Once `mail.example.com` has an MX or a TXT record, the wildcard no longer covers that name, and the page that used to open there is gone. Give the name an A record of its own in the same sitting.',
      ),
      docsText(
        'DigitalOcean registers no domains, so yours is registered somewhere else, and two things are set there. The name servers must be all three, `ns1`, `ns2` and `ns3.digitalocean.com`. And DNSSEC must be off, because these servers do not work for a domain that has it on.',
      ),
      docsText(
        'There is no import for a zone. A domain you add starts with the NS records and nothing else. Write down the MX and TXT records of the old provider and create them one by one before you change the name servers, or mail stops with the switch.',
      ),
      docsText(
        'The help gives no maximum for a TXT value. In the questions of the community people report a refusal at 512 characters. A 2048-bit DKIM key has about 400 and fits, one with 4096 bits does not.',
      ),
    ],
    trouble: [
      {
        sign: 'A subdomain no longer opens after you gave it mail records',
        fix: 'A wildcard used to answer for it. Create the A record it needs.',
      },
      {
        sign: '`Data needs to end with a dot (.)`',
        fix: 'The API or `doctl` got a host name without the final dot. Write `mx.example.net.`.',
      },
      {
        sign: '"Name already exists" when you add the domain',
        fix: 'The domain is in DigitalOcean already, perhaps in another team. Add the records there.',
      },
      {
        sign: 'Some resolvers know the domain and others do not',
        fix: 'Look for a missing third name server at the registrar. A change of name servers usually takes 24 to 48 hours.',
      },
    ],
    sources: [
      '<doRecords>Create, edit, and delete DNS records</doRecords>: the fields of each type and the TTL',
      '<doLimits>DNS limits</doLimits>: wildcards, DNSSEC, the lowest TTL',
      '<doCommand>doctl compute domain records create</doCommand>',
      '<doAdd>Add domains</doAdd> and <doResolve>Why does my domain fail to resolve</doResolve>',
      '<doImport>Can I import a DNS zone</doImport>',
      'Community questions on the <doDot>final dot</doDot> and on <doLong>long keys</doLong>',
    ],
    links: {
      doRecords: DNS_DIGITALOCEAN.source,
      doLimits: 'https://docs.digitalocean.com/products/networking/dns/details/limits/',
      doCommand:
        'https://docs.digitalocean.com/reference/doctl/reference/compute/domain/records/create/',
      doAdd: 'https://docs.digitalocean.com/products/networking/dns/how-to/add-domains/',
      doResolve: 'https://docs.digitalocean.com/support/why-does-my-domain-fail-to-resolve/',
      doImport: 'https://docs.digitalocean.com/support/can-i-import-a-dns-zone/',
      doDot:
        'https://www.digitalocean.com/community/questions/how-to-update-dns-records-receiving-data-needs-to-end-with-a-dot',
      doLong:
        'https://www.digitalocean.com/community/questions/can-t-set-a-dkim-record-since-it-s-too-long',
    },
  },
)

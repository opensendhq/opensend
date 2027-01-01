import { DOCS_DNS_HEADS_CLOUDS } from '@/constants/docs-dns-heads-clouds'
import { DOCS_BASH, docsCode, docsText } from '@/constants/docs'
import { DNS_HETZNER } from '@/constants/dns-providers-clouds'
import type { DocsPage } from '@/types/interfaces/docs'
import { docsDnsGuide } from '@/constants/docs-dns'

export const DOCS_PAGE_DNS_HETZNER: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_CLOUDS.hetzner,
  DNS_HETZNER,
  {
    open: [
      'Open the project of your zone in the Hetzner Console.',
      'Click DNS in the menu on the left and select the zone.',
      'Click Type to open the list and pick TXT or MX.',
      'Fill in Name and Value, then click Add.',
    ],
    opened: [
      docsText(
        '`hcloud`, the command line of Hetzner, needs the quotation marks of a TXT value inside your own. `add-records` keeps what the name already has, and `set-records` replaces it:',
      ),
      docsCode(
        DOCS_BASH,
        `hcloud zone add-records --record '"p=MIGfMA0..."' example.com key1._domainkey.mail TXT
hcloud zone add-records --record '10 mx.example.net.' example.com mail MX`,
      ),
    ],
    typing: [
      'Type the quotation marks around a TXT value yourself. They are required here.',
      'Above 255 characters, one value holds several strings, `"first part" "second part"`. You need not count: the <dnsRecordHelper>DNS record helper</dnsRecordHelper> prints a long key ready for this form.',
      'In the API and in `hcloud` the priority is the start of the MX value, as in the table. The help shows no picture of the MX form. If yours has a field for the priority, put the number there and only the host into Value.',
      'TTL can stay empty. The record then takes the TTL of the zone. The lowest you can enter is 60 seconds.',
    ],
    quirks: [
      docsText(
        'One dot decides where your mail goes. The Console takes a mail server without a final dot for a name inside your zone, so `mx.example.net` is saved as `mx.example.net.example.com`, a host that does not exist. Type `mx.example.net.`, and do the same with the target of a CNAME.',
      ),
      docsText(
        'Most instructions on the web show a page that is gone. The DNS Console at dns.hetzner.com was removed on 27 May 2026 and leads to the Hetzner Console now. Its API went too, and its tokens do not work with the new one. A script, a certificate client or a plugin that wrote records there needs an API token of the project.',
      ),
      docsText(
        'Hetzner clears out zones nobody uses. If the domain points to other name servers for more than 28 days, its zone is deleted with all records, after several reminders by email. Prepare your records here in advance, but not months in advance.',
      ),
      docsText(
        'There are no zones for a subdomain. Records for `mail.example.com` go into the zone of `example.com`, with `mail` at the end of the name.',
      ),
      docsText(
        'Domains that came with a web hosting package live in konsoleH, with name servers like `ns1.your-server.de`. Their records are changed there and not in the Console.',
      ),
    ],
    trouble: [
      {
        sign: 'The answer for your MX record ends in your own domain',
        fix: 'The final dot is missing. Change the value to `mx.example.net.`.',
      },
      {
        sign: '"Zone already claimed by somebody else"',
        fix: 'The zone may still be in konsoleH. Delete it there, then create it in the Console.',
      },
      {
        sign: 'An email says that your zone "has an incorrect delegation and will soon be deleted"',
        fix: 'Open the Name servers tab of the zone and set the three names it shows at your registrar.',
      },
      {
        sign: 'A second value for the same name is refused over its TTL',
        fix: 'Records of one name and type share a TTL. Use the one that is set, or leave the field empty.',
      },
    ],
    sources: [
      '<hzAdd>Adding records</hzAdd>: the form',
      '<hzTxt>TXT record</hzTxt> and <hzMx>MX record</hzMx>: quotation marks, strings, the final dot',
      '<hzOverview>Overview</hzOverview>: name servers and limits',
      '<hzGeneral>General questions</hzGeneral> and <hzZones>questions on zones</hzZones>',
      '<hzMoved>Features and integrations</hzMoved> and the <hzStatus>shutdown notice</hzStatus> of the old DNS Console',
      '<hzCli>hcloud zone add-records</hzCli> and the <hzApi>Cloud API</hzApi>',
    ],
    links: {
      hzAdd: DNS_HETZNER.source,
      hzTxt: 'https://docs.hetzner.com/networking/dns/record-types/txt-record/',
      hzMx: 'https://docs.hetzner.com/networking/dns/record-types/mx-record/',
      hzOverview: 'https://docs.hetzner.com/networking/dns/overview/',
      hzGeneral: 'https://docs.hetzner.com/networking/dns/faq/general/',
      hzZones: 'https://docs.hetzner.com/networking/dns/faq/zones/',
      hzMoved:
        'https://docs.hetzner.com/networking/dns/migration-to-hetzner-console/features-and-differences/',
      hzStatus: 'https://status.hetzner.com/incident/c2146c42-6dd2-4454-916a-19f07e0e5a44',
      hzCli:
        'https://github.com/hetznercloud/cli/blob/main/docs/reference/manual/hcloud_zone_add-records.md',
      hzApi: 'https://docs.hetzner.cloud/reference/cloud#zone-rrsets',
    },
  },
)

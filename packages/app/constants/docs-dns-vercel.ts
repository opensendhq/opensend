import { DOCS_DNS_HEADS_CLOUDS } from '@/constants/docs-dns-heads-clouds'
import { DOCS_BASH, docsCode, docsText } from '@/constants/docs'
import { DNS_VERCEL } from '@/constants/dns-providers-clouds'
import type { DocsPage } from '@/types/interfaces/docs'
import { docsDnsGuide } from '@/constants/docs-dns'

export const DOCS_PAGE_DNS_VERCEL: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_CLOUDS.vercel,
  DNS_VERCEL,
  {
    open: [
      'Select Domains in the sidebar of your Vercel dashboard and click the domain.',
      'Open its DNS Records tab and select Add record.',
      'Choose the Type and fill in Name and Value, with a Priority for MX.',
      'Select Add record in the form to save it.',
    ],
    opened: [
      docsText(
        'Is there no Add record button? Then the domain is not on Vercel DNS, and a record belongs at the provider that answers for it now. Set up Vercel DNS, the button in its place, is for moving the whole domain.',
      ),
      docsText(
        'The Vercel CLI takes the domain, the name, the type and the value in that order, and the priority of an MX record last:',
      ),
      docsCode(
        DOCS_BASH,
        `vercel dns add example.com key1._domainkey.mail TXT "p=MIGfMA0..."
vercel dns add example.com mail MX mx.example.net 10
vercel dns list example.com`,
      ),
    ],
    typing: [
      "For the domain itself, leave Name blank in the dashboard and write `'@'` on the command line.",
      'For a subdomain that sends mail, Name is its prefix alone.',
      'TTL is 60 seconds if you do not touch it, short enough to correct a mistake while you wait.',
      'The help says nothing about the length of a TXT value or about quotation marks. Paste a long key whole and without them, then compare its last characters in the check below.',
    ],
    quirks: [
      docsText(
        'The usual mistake is to look for the DNS of a site at the company that hosts the site. A project can use a domain through an A or a CNAME record, and then Vercel serves the pages and somebody else the records. Adding the domain to a project moves nothing. `dig NS example.com +short` settles it: if the answer is not `ns1.vercel-dns.com` and `ns2.vercel-dns.com`, take the guide of the provider it names.',
      ),
      docsText(
        'Switching to the name servers of Vercel is how mail gets lost. Vercel has no mailboxes, and from that moment the MX, SPF and DKIM records at the old provider count for nothing. Copy them here first. `vercel dns import example.com zone.txt` takes a zone file. Keep the old zone for the 48 hours the switch can take.',
      ),
      docsText(
        'Add DNS Preset writes all records of a common mail provider at once. If it brought an SPF record, add your sending service to that one. Vercel itself points out that two at one name end in a `permerror`, and <dns>merging them</dns> is a matter of one line.',
      ),
      docsText(
        'The list also holds default records that have no way to be deleted. A record of your own overrides them where you need it.',
      ),
    ],
    trouble: [
      {
        sign: '`ns1.vercel-dns.com` has the record and your sending service does not see it',
        fix: 'Either the domain uses other name servers, or an old answer has to run out first. Vercel asks for up to 24 hours.',
      },
      {
        sign: 'Mail stopped arriving after the name servers changed',
        fix: 'The MX records stayed at the old provider. Add them under DNS Records.',
      },
      {
        sign: 'A value is wrong and you work in a terminal',
        fix: '`vercel dns list` prints the ID of the record, and `vercel dns update <record-id> --value` changes it in place.',
      },
    ],
    sources: [
      '<vcRecords>Managing DNS records</vcRecords>: the form, presets, defaults and email',
      '<vcCli>vercel dns</vcCli>: every command',
      '<vcServers>Managing nameservers</vcServers> and <vcTrouble>troubleshooting domains</vcTrouble>',
    ],
    links: {
      vcRecords: DNS_VERCEL.source,
      vcCli: 'https://vercel.com/docs/cli/dns',
      vcServers: 'https://vercel.com/docs/domains/managing-nameservers',
      vcTrouble: 'https://vercel.com/docs/domains/troubleshooting',
    },
  },
)

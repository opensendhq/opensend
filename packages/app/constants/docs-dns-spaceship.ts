import { DNS_SPACESHIP } from '@/constants/dns-providers-registrars'
import { DOCS_TEXT, docsCode, docsText } from '@/constants/docs'
import { docsDnsGuide } from '@/constants/docs-dns'
import { DOCS_DNS_HEADS_REGISTRARS } from '@/constants/docs-dns-heads-registrars'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_PAGE_DNS_SPACESHIP: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_REGISTRARS.spaceship,
  DNS_SPACESHIP,
  {
    open: [
      'Open Advanced DNS and click the small arrow next to the domain.',
      'Look at the line Nameservers. It should say Spaceship nameservers.',
      'Click Add record and choose TXT or MX.',
      'Fill in the new row under Custom records and click Add.',
    ],
    opened: [
      docsText(
        'An AI assistant can do this for you. Spaceship runs an MCP server at `https://mcp.spaceship.com/mcp` that reads, saves and deletes the DNS records of your domains. Saving never overwrites: for a corrected value the assistant has to delete the old record as well, and a deletion cannot be undone.',
      ),
    ],
    typing: [
      'Your domain is printed behind the Host field. Type `@` for the domain itself, or only the part before it.',
      'The help uses a TTL of 20 minutes. The MCP server takes 60 to 3600 seconds.',
      'For MX the lower number comes first, and 0 is allowed. Spaceship\'s own mail uses it.',
    ],
    quirks: [
      docsText(
        'You can edit records here that do nothing. Once a domain uses the name servers of another company, its records at Spaceship move to a section called Inactive records. They can still be changed and saved, and they count again only when the domain comes back. That is handy before a move, and a wasted hour if you wait for your sending service to find them.',
      ),
      docsText(
        'The list also holds records that are not yours. Custom records are what you typed. Others belong to a product of Spaceship and are managed by it. With Spacemail on the domain, its DKIM record is added for you, and its SPF is `v=spf1 include:spf.spacemail.com ~all`. A second sender needs one record that names both:',
      ),
      docsCode(DOCS_TEXT, 'v=spf1 include:spf.spacemail.com include:spf.example.net ~all'),
      docsText(
        'Spacemail receives through `mx1.spacemail.com` and `mx2.spacemail.com`, both with priority 0. Nothing comes before 0, so an MX record of another service with 10 waits behind them and gets no mail while Spacemail answers. Let the other service receive on a subdomain, or remove the two.',
      ),
      docsText(
        'Do not copy the DMARC example from the help on Spacemail. It says `rua=mailto@yourdomain.com`, without the colon, and no report can arrive there. Write `rua=mailto:` and the whole address behind it. The generator that the help sends you to also asks for a percentage. That is the tag `pct`, which <spPct>RFC 9989</spPct> has removed, so delete it from the result.',
      ),
    ],
    trouble: [
      {
        sign: 'The record is saved, and `dig` prints nothing',
        fix: 'See whether it stands under Inactive records. Then it has to be added at the company whose name servers the domain uses.',
      },
      {
        sign: 'Your sending service still reports the record as missing',
        fix: 'Wait half an hour. Spaceship asks for 30 minutes, and its servers let others remember a missing name for as long.',
      },
      {
        sign: 'The old value is still there beside the new one',
        fix: 'You or an assistant added a record where one had to be changed. Delete the old one.',
      },
      {
        sign: 'You changed the name servers today',
        fix: 'That can take up to 48 hours. Until then some servers still ask the company you left.',
      },
    ],
    sources: [
      '<spDmarc>How to set up a DMARC record</spDmarc>: the clicks and the fields',
      '<spServers>How to use custom nameservers</spServers>: Inactive records',
      '<spRecords>DNS records for Spacemail</spRecords> and <spDkim>its DKIM record</spDkim>',
      '<spMcp>Spaceship MCP, tools reference</spMcp>: custom and product records, names and TTL',
      'The half hour for a missing name: what the name servers of Spaceship answered on 1 January 2027',
    ],
    links: {
      spDmarc: DNS_SPACESHIP.source,
      spServers: 'https://www.spaceship.com/knowledgebase/connect-domain-custom-nameservers/',
      spRecords:
        'https://www.spaceship.com/knowledgebase/spacemail-dns-records-third-party-domain/',
      spDkim: 'https://www.spaceship.com/knowledgebase/setup-dkim-record-spacemail/',
      spMcp: 'https://www.spaceship.com/knowledgebase/spaceship-mcp/',
      spPct: 'https://www.rfc-editor.org/rfc/rfc9989.html',
    },
  },
)

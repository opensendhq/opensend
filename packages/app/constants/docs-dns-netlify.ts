import { DOCS_DNS_HEADS_CLOUDS } from '@/constants/docs-dns-heads-clouds'
import { DNS_NETLIFY } from '@/constants/dns-providers-clouds'
import type { DocsPage } from '@/types/interfaces/docs'
import { docsDnsGuide } from '@/constants/docs-dns'
import { docsText } from '@/constants/docs'

export const DOCS_PAGE_DNS_NETLIFY: DocsPage = docsDnsGuide(
  DOCS_DNS_HEADS_CLOUDS.netlify,
  DNS_NETLIFY,
  {
    open: [
      'Select Domains in the navigation of your Netlify team and choose the domain.',
      'Go to the end of the DNS records section and select Add new record.',
      'Choose the Record type, then fill in Name and Value.',
      'Select Save.',
    ],
    opened: [
      docsText(
        'The same page lists four name servers under Name servers, in a form like `dns1.p01.nsone.net`. They vary from domain to domain. Use one of yours in the check below.',
      ),
      docsText(
        'The Netlify CLI has no command for records. Its `netlify api` command reaches the API, where `createDnsRecord` takes `type`, `hostname`, `value`, `ttl` and `priority`.',
      ),
    ],
    typing: [
      'Under Name, the form prints the host that an `@` stands for. Read it before you save.',
      'The Value of an MX record is the bare mail server, without `https://` in front.',
      'TTL in seconds is optional, and an empty one becomes 3600.',
      'Choose TXT for an SPF value. The list still offers a type named SPF, which Netlify calls deprecated.',
    ],
    quirks: [
      docsText(
        'There is no edit button. To correct a record you add the new one, open the row of the old one and select Delete. For most records that order is right, since nothing goes missing in between. For SPF it means two records at one name until you have deleted the first, and <dns>two are an error</dns> to every receiver. Do both steps in one go.',
      ),
      docsText(
        'Netlify describes a TXT record as holding up to 255 characters and does not say what becomes of a longer one. A 2048-bit DKIM key is longer. After saving it, run the check below and compare the end of the key with your original. If it is cut, ask your sending service for a 1024-bit key or for CNAME records.',
      ),
      docsText(
        'The records work only while the domain uses these name servers. A site can run at Netlify with its DNS elsewhere, and then mail records belong there. Coming the other way, copy your MX records here before you change the name servers. Netlify puts that warning at the top of its own guide.',
      ),
      docsText(
        'DNSSEC has to be off. Netlify DNS does not support it, and if the registrar still announces it, every resolver that checks signatures finds no domain at all.',
      ),
      docsText(
        'Rows of the types NETLIFY and NETLIFYv6 connect your site. They have nothing to do with mail, so leave them. Records for a mail service may stay as long as one of your sites at Netlify uses the domain.',
      ),
    ],
    trouble: [
      {
        sign: 'A checker reports two SPF records',
        fix: 'The old one is still in the list. Open its row and delete it.',
      },
      {
        sign: 'The domain "is not resolvable with a resolver that validates DNSSEC"',
        fix: 'Turn DNSSEC off at the registrar.',
      },
      {
        sign: 'The record is saved, and the check above has it, but nobody else',
        fix: 'Compare `dig +short NS example.com` with the list under Name servers. New records need a few hours at most, new name servers a day.',
      },
      {
        sign: 'You want a copy before you delete anything',
        fix: 'Download records saves the whole list as a CSV file.',
      },
    ],
    sources: [
      '<nfRecords>DNS records</nfRecords> and <nfManage>Manage DNS records</nfManage>: types, adding, deleting',
      '<nfServers>Netlify name servers</nfServers> and <nfSetup>Set up Netlify DNS</nfSetup>',
      '<nfTrouble>Troubleshooting tips</nfTrouble>: DNSSEC and zones without delegation',
      '<nfMail>How can I receive emails on my domain</nfMail>: the form for an MX record',
      '<nfApi>Netlify API</nfApi>: `createDnsRecord`',
    ],
    links: {
      nfRecords: DNS_NETLIFY.source,
      nfManage: 'https://docs.netlify.com/manage/domains/manage-domains/manage-dns-records/',
      nfServers: 'https://docs.netlify.com/manage/domains/configure-domains/netlify-name-servers/',
      nfSetup: 'https://docs.netlify.com/manage/domains/set-up-netlify-dns/',
      nfTrouble: 'https://docs.netlify.com/manage/domains/troubleshooting-tips/',
      nfMail:
        'https://answers.netlify.com/t/support-guide-how-can-i-receive-emails-on-my-domain/178',
      nfApi: 'https://open-api.netlify.com/',
    },
  },
)

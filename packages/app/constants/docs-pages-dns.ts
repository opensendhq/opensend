import { DNS_PROVIDERS } from '@/constants/dns-providers'
import {
  DOCS_BASH,
  docsCode,
  docsList,
  docsSteps,
  docsTable,
  docsText,
  docsView,
} from '@/constants/docs'
import { DOCS_DNS_DOMAIN, DOCS_DNS_READ_ON, DOCS_DNS_ZONE } from '@/constants/docs-dns'
import { DOCS_DNS_HEADS } from '@/constants/docs-dns-heads'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_VIEWS } from '@/constants/docs-views'
import { dashboardDay } from '@/lib/dashboard-format'
import { docsTagOf } from '@/lib/docs-tag'
import type { DocsPage } from '@/types/interfaces/docs'
import type { DnsProvider } from '@/types/interfaces/docs-dns'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'

const guideOf = (provider: DnsProvider): string => {
  const tag = docsTagOf(DOCS_DNS_HEADS[provider.id]?.slug ?? '')
  return `<${tag}>${provider.name}</${tag}>`
}

export const DOCS_PAGE_DNS: DocsPage = {
  ...DOCS_HEADS.DNS,
  links: {
    rfcSpf: 'https://www.rfc-editor.org/rfc/rfc7208.html',
    rfcDkim: 'https://www.rfc-editor.org/rfc/rfc6376.html',
    rfcDmarc: 'https://www.rfc-editor.org/rfc/rfc9989.html',
    rfcSmtp: 'https://www.rfc-editor.org/rfc/rfc5321.html',
    rfcNames: 'https://www.rfc-editor.org/rfc/rfc1034.html',
    rfcMissing: 'https://www.rfc-editor.org/rfc/rfc2308.html',
    googleSenders: 'https://support.google.com/mail/answer/81126',
  },
  sections: [
    {
      id: 'providers',
      title: 'Open the guide of your provider',
      blocks: [
        docsText(
          'Each guide says where the records are edited, what goes into each field there, and what goes wrong at that provider and nowhere else. Registrars and web hosts:',
        ),
        docsView(DOCS_VIEWS.DNS_REGISTRARS),
        docsText('Clouds and platforms:'),
        docsView(DOCS_VIEWS.DNS_CLOUDS),
      ],
    },
    {
      id: 'find',
      title: 'Find out who runs your DNS',
      blocks: [
        docsText(
          'It is not always the company that sold you the domain. A domain bought in one place can have its DNS at a web host, at Cloudflare or at Vercel. Ask for its name servers:',
        ),
        docsCode(DOCS_BASH, `dig +short NS ${DOCS_DNS_ZONE}`),
        docsText(
          `On Windows, \`nslookup -type=ns ${DOCS_DNS_ZONE}\` answers the same. Ask for the domain itself and not for a subdomain, which has no name servers of its own in most cases. Then look at how the names end:`,
        ),
        docsTable(
          'Name servers and the guide for each',
          ['The names end in', 'Your DNS is at'],
          DNS_PROVIDERS.map((provider) => [
            provider.nameservers.map((name) => `\`${name}\``).join(', ') || 'The names of your web host',
            guideOf(provider),
          ]),
        ),
        docsText(
          'Two endings belong to more than one company: `googledomains.com` to Squarespace and Google Cloud DNS, `nsone.net` to Squarespace and Netlify. If you find one of these, it is the company where you pay for the domain or the site.',
        ),
      ],
    },
    {
      id: 'records',
      title: 'What each record does',
      blocks: [
        docsTable(
          'The four records of an email service',
          ['Record', 'Where it goes', 'What it does'],
          [
            [
              'DKIM',
              'A `TXT` or a `CNAME` at a name that ends in `._domainkey`',
              'Holds the public key that proves a mail came from you and was not changed on the way.',
            ],
            [
              'SPF',
              'A `TXT` that starts with `v=spf1`, at the domain bounces go back to',
              'Lists the servers that may send for the domain.',
            ],
            [
              'DMARC',
              'A `TXT` that starts with `v=DMARC1`, at `_dmarc`',
              'Says what a receiver should do with mail in your name that passes neither of the two.',
            ],
            [
              'MX',
              'An `MX` at the domain or the subdomain that receives',
              'Says which server takes the mail for it. Leave it out if you only send.',
            ],
          ],
        ),
        docsText(
          'Gmail asks for SPF or DKIM from everyone who sends to it, and for all three from anyone who sends it 5,000 messages a day. Mail without them can land in spam or come back with `5.7.26`.',
        ),
      ],
    },
    {
      id: 'name',
      title: 'What to type as the name',
      blocks: [
        docsText(
          `This is where most records go wrong. Say the domain is \`${DOCS_DNS_ZONE}\`, you send from \`${DOCS_DNS_DOMAIN}\`, and the service asks for a key at \`key1._domainkey.${DOCS_DNS_DOMAIN}\`.`,
        ),
        docsList(
          `Most providers add the domain by themselves. Type \`key1._domainkey.mail\`. With the whole name, the record ends up at \`key1._domainkey.${DOCS_DNS_DOMAIN}.${DOCS_DNS_ZONE}\`, where nobody looks.`,
          'For the domain itself, some want `@` and some an empty field.',
        ),
        docsText(
          'Paste a record into the <toolDnsRecordHelper>DNS record helper</toolDnsRecordHelper>, and it shows what to type in each field at your provider.',
        ),
      ],
    },
    {
      id: 'mistakes',
      title: 'Mistakes that happen at every provider',
      blocks: [
        docsTable(
          'Mistakes that happen at every provider',
          ['What you see', 'Why', 'What to do'],
          [
            [
              'SPF fails with `permerror`, and two records start with `v=spf1`',
              'A name can have one SPF record. A receiver that finds two gives up on both.',
              'Keep one and put every service in it: `v=spf1 include:_spf.google.com include:spf.example.net ~all`',
            ],
            [
              'SPF fails with `permerror`, and there is only one',
              'More than ten of its parts need a DNS lookup. Those inside an `include:` count too.',
              'Take out the services you left, or send from a subdomain that has a record of its own.',
            ],
            [
              'DMARC counts as missing, though it is there',
              'With two records at `_dmarc`, neither counts.',
              'Delete one of them.',
            ],
            [
              'The DKIM key is cut off or refused',
              'One string of a `TXT` record holds 255 characters, and a 2048-bit key is longer.',
              'Most providers split it for you. If yours does not, write two strings in quotes with a space between them. They are read as one.',
            ],
            [
              'A `CNAME` cannot be saved',
              'It cannot share its name with any other record.',
              'Delete the old record at that name first, if nothing needs it.',
            ],
            [
              'Mail to your own address stops after you add an `MX`',
              'Mail goes to the record with the lowest number, and between equal numbers it is shared out at random.',
              'Let one service receive at each name. Give a second one a subdomain.',
            ],
          ],
        ),
      ],
    },
    {
      id: 'wait',
      title: 'How long it takes',
      blocks: [
        docsText(
          'Nothing has to spread across the internet. Each resolver asks your provider when somebody needs the record, and then keeps the answer for a while. So it depends on what was asked before:',
        ),
        docsList(
          'A new name that nobody asked for is found at once.',
          `A name that was asked for too early is remembered as missing. The last number in the answer of \`dig +short SOA ${DOCS_DNS_ZONE}\` says for how many seconds at most.`,
          'A record you changed is seen once the old copy has run out, which takes as long as its TTL.',
        ),
        docsText('To see what your provider serves right now, ask one of its name servers by name:'),
        docsCode(DOCS_BASH, `dig +short TXT _dmarc.${DOCS_DNS_DOMAIN} @ns1.example.net`),
        docsSteps(
          'It answers, and a plain `dig` does not: the record is right. Wait.',
          'It answers nothing: the record was not saved, or sits at another name. Look for a name with the domain in it twice.',
        ),
      ],
    },
    {
      id: 'next',
      title: 'When the records are in',
      blocks: [
        docsText(
          `Let your sending service check them. In ${PRODUCT_NAME} that is Check again on the page of the <domains>domain</domains>. If a mail still comes back, its <bounceCodes>bounce code</bounceCodes> says why.`,
        ),
      ],
    },
    {
      id: 'sources',
      title: 'Where this comes from',
      blocks: [
        docsText(
          `The standards, and what Google asks of senders, read on ${dashboardDay(DOCS_DNS_READ_ON)}.`,
        ),
        docsList(
          '<rfcSpf>RFC 7208</rfcSpf>: SPF, the single record and the ten lookups.',
          '<rfcDkim>RFC 6376</rfcDkim>: DKIM, and how the strings of a key are joined.',
          '<rfcDmarc>RFC 9989</rfcDmarc>: DMARC, which replaced RFC 7489 in May 2026.',
          '<rfcSmtp>RFC 5321</rfcSmtp>: which `MX` gets the mail.',
          '<rfcNames>RFC 1034</rfcNames>: a `CNAME` and the other records at its name.',
          '<rfcMissing>RFC 2308</rfcMissing>: how long a missing record is remembered.',
          '<googleSenders>Email sender guidelines</googleSenders> of Gmail.',
        ),
      ],
    },
  ],
}

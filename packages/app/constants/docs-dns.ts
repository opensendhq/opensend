import { DNS_MX, DNS_ROOT_HOST, DNS_TXT } from '@/constants/dns-names'
import { DOCS_BASH, docsCode, docsList, docsSteps, docsTable, docsText } from '@/constants/docs'
import { SITE_TOOL_IDS, SITE_TOOL_PROVIDER_PARAM, siteToolPath } from '@/constants/site-tools'
import { dashboardDay } from '@/lib/dashboard-format'
import { dnsFullName, dnsNameAt, dnsValueAt, dnsValueLabel } from '@/lib/dns-names'
import type { DocsPage } from '@/types/interfaces/docs'
import type {
  DnsProvider,
  DocsDnsHead,
  DocsDnsParts,
  DocsDnsRecord,
} from '@/types/interfaces/docs-dns'

export const DOCS_DNS_READ_ON: string = '2027-01-01'

export const DOCS_DNS_ZONE: string = 'example.com'

export const DOCS_DNS_DOMAIN: string = 'mail.example.com'

export const DOCS_DNS_EMPTY: string = 'leave it empty'

export const DOCS_DNS_RECORDS: DocsDnsRecord[] = [
  {
    label: 'DKIM',
    type: DNS_TXT,
    host: 'key1._domainkey',
    value: 'p=MIGfMA0...',
    priority: null,
  },
  {
    label: 'SPF',
    type: DNS_TXT,
    host: DNS_ROOT_HOST,
    value: 'v=spf1 include:spf.example.net ~all',
    priority: null,
  },
  {
    label: 'DMARC',
    type: DNS_TXT,
    host: '_dmarc',
    value: 'v=DMARC1; p=none;',
    priority: null,
  },
  {
    label: 'receiving mail',
    type: DNS_MX,
    host: DNS_ROOT_HOST,
    value: 'mx.example.net',
    priority: 10,
  },
]

const codeOf = (text: string): string => (text ? `\`${text}\`` : DOCS_DNS_EMPTY)

const labelOf = (provider: DnsProvider, record: DocsDnsRecord): string => {
  const label = dnsValueLabel(provider, record.type)
  return label === provider.fields.value ? '' : `${label} `
}

const priorityOf = (provider: DnsProvider, record: DocsDnsRecord): string => {
  if (record.priority === null || !provider.fields.priority) return ''
  return `, ${provider.fields.priority} \`${record.priority}\``
}

export const docsDnsTable = (provider: DnsProvider) =>
  docsTable(
    `What to type at ${provider.name}`,
    [
      provider.fields.type,
      `${provider.fields.name} for ${DOCS_DNS_ZONE}`,
      `${provider.fields.name} for ${DOCS_DNS_DOMAIN}`,
      provider.fields.value,
    ],
    DOCS_DNS_RECORDS.map((record) => [
      `\`${record.type}\` for ${record.label}`,
      codeOf(dnsNameAt(provider, dnsFullName(record.host, DOCS_DNS_ZONE), DOCS_DNS_ZONE)),
      codeOf(dnsNameAt(provider, dnsFullName(record.host, DOCS_DNS_DOMAIN), DOCS_DNS_ZONE)),
      `${labelOf(provider, record)}${codeOf(dnsValueAt(provider, record))}${priorityOf(provider, record)}`,
    ]),
  )

export const docsDnsGuide = (
  head: DocsDnsHead,
  provider: DnsProvider,
  parts: DocsDnsParts,
): DocsPage => ({
  ...head,
  links: {
    ...parts.links,
    dnsRecordHelper: `${siteToolPath(SITE_TOOL_IDS.DNS_RECORD_HELPER)}?${SITE_TOOL_PROVIDER_PARAM}=${provider.id}`,
  },
  sections: [
    {
      id: 'open',
      title: `Open the records at ${provider.name}`,
      blocks: [docsSteps(...parts.open), ...(parts.opened ?? [])],
    },
    {
      id: 'type',
      title: 'What to type',
      blocks: [
        docsText(
          'Copy each value from your sending service, or paste its record into the <dnsRecordHelper>DNS record helper</dnsRecordHelper>, which sorts it into these fields. The names below are for the domain itself and for a subdomain such as `mail.example.com`.',
        ),
        docsDnsTable(provider),
        docsList(...parts.typing),
      ],
    },
    { id: 'differences', title: `What is different at ${provider.name}`, blocks: parts.quirks },
    {
      id: 'check',
      title: 'Check that it is there',
      blocks: [
        docsText(
          `Ask a name server of ${provider.name} directly, and you see the record before the rest of the internet does.`,
        ),
        docsCode(
          DOCS_BASH,
          `dig +short TXT key1._domainkey.${DOCS_DNS_DOMAIN} @${provider.nameserver}`,
        ),
        docsTable(
          `Problems at ${provider.name}`,
          ['What you see', 'What to do'],
          parts.trouble.map(({ sign, fix }) => [sign, fix]),
        ),
      ],
    },
    {
      id: 'sources',
      title: 'Where this comes from',
      blocks: [
        docsText(
          `The help pages of ${provider.name}, read on ${dashboardDay(DOCS_DNS_READ_ON)}. A screen there can have changed since.`,
        ),
        docsList(...parts.sources),
      ],
    },
  ],
})

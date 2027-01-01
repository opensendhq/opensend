import {
  DNS_HELPER_BLANK,
  DNS_HELPER_FIELDS,
  DNS_HELPER_NOTES,
  DNS_HELPER_PRIORITY_MOST,
  DNS_HELPER_PROBLEMS,
  DNS_HELPER_PROVIDERS,
  DNS_HELPER_TEXT_LIMIT,
  DNS_HELPER_TRAITS,
  SPF_TERM_SOURCES,
} from '@/constants/dns-helper'
import {
  ChartBar,
  ClipboardText,
  ClockCountdown,
  CopySimple,
  EnvelopeSimple,
  Globe,
  GlobeSimple,
  LinkSimple,
  Signpost,
  TextAa,
} from '@phosphor-icons/react'
import type {
  DnsHelperEmpty,
  DnsHelperExample,
  DnsHelperNoteFace,
  DnsHelperReading,
  DnsHelperTypeFace,
} from '@/types/interfaces/site-tool-dns-record-helper'
import type {
  DnsHelperField,
  DnsHelperNote,
  DnsHelperProblem,
  SpfTermSource,
} from '@/types/types/site-tool-dns-record-helper'
import { DNS_CLOUDFLARE, DNS_GOOGLE_CLOUD, DNS_ROUTE_53 } from '@/constants/dns-providers-clouds'
import type { SiteToolCopy, SiteToolExample } from '@/types/interfaces/site-tools'
import { DNS_CNAME, DNS_MX, DNS_ROOT_HOST, DNS_TXT } from '@/constants/dns-names'
import { SITE_TOOL_FINDING_KINDS, SITE_TOOL_IDS } from '@/constants/site-tools'
import { SITE_OPERATIONS_LIST_FORMAT } from '@/constants/site-operations'
import type { SearchSelectOption } from '@repo/ui/types/interfaces/ui'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { DnsProvider } from '@/types/interfaces/docs-dns'
import { DOCS_DNS_HEADS } from '@/constants/docs-dns-heads'
import { dashboardLongDay } from '@/lib/dashboard-format'
import { DOCS_DNS_READ_ON } from '@/constants/docs-dns'
import { homepageCount } from '@/lib/homepage-pricing'
import { m } from '@repo/messages/paraglide/messages'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { BLOG_LINKS } from '@/constants/blog-links'
import { docsPagePath } from '@/constants/docs-nav'
import { docsTagOf } from '@/lib/docs-tag'

export const DNS_HELPER_RFC_URL: string =
  'https://www.rfc-editor.org/rfc/rfc7208.html#section-4.6.4'

export const DNS_HELPER_FIND_LINKS: Record<string, string> = {
  find: `${docsPagePath(DOCS_HEADS.DNS.slug)}#find`,
}

export const DNS_HELPER_TERM_CLASS: string = 'font-code text-[12.5px] [overflow-wrap:anywhere]'

export const DNS_HELPER_PAIR_CLASS: string = 'grid gap-5 sm:grid-cols-2'

const listed = (names: string[]): string =>
  new Intl.ListFormat('en', SITE_OPERATIONS_LIST_FORMAT).format(names)

const namesOf = (fits: (provider: DnsProvider) => boolean): string =>
  listed(DNS_HELPER_PROVIDERS.filter(fits).map(({ name }) => name))

export const DNS_HELPER_TYPE_FACES: DnsHelperTypeFace[] = [
  {
    value: DNS_TXT,
    icon: TextAa,
    host: () => m['site.tools.dnsRecordHelper.hostPlaceholder'](),
    sample: () => m['site.tools.dnsRecordHelper.textPlaceholder'](),
  },
  {
    value: DNS_MX,
    icon: EnvelopeSimple,
    host: () => m['site.tools.dnsRecordHelper.rootPlaceholder'](),
    sample: () => m['site.tools.dnsRecordHelper.mailPlaceholder'](),
  },
  {
    value: DNS_CNAME,
    icon: LinkSimple,
    host: () => m['site.tools.dnsRecordHelper.hostPlaceholder'](),
    sample: () => m['site.tools.dnsRecordHelper.aliasPlaceholder'](),
  },
]

export const DNS_HELPER_OPTIONS: SearchSelectOption[] = DNS_HELPER_PROVIDERS.map(
  ({ id, name, nameservers }) => ({
    value: id,
    label: name,
    hint: nameservers[0],
    keywords: [id, ...nameservers].join(' '),
  }),
)

export const DNS_HELPER_PROBLEM_TEXTS: Record<
  DnsHelperProblem,
  (reading: DnsHelperReading) => string
> = {
  [DNS_HELPER_PROBLEMS.HOST_SHAPE]: () => m['site.tools.dnsRecordHelper.problemHostShape'](),
  [DNS_HELPER_PROBLEMS.VALUE_SIZE]: () =>
    m['site.tools.dnsRecordHelper.problemValueSize']({
      limit: homepageCount(DNS_HELPER_TEXT_LIMIT),
    }),
  [DNS_HELPER_PROBLEMS.TARGET_SHAPE]: () => m['site.tools.dnsRecordHelper.problemTargetShape'](),
  [DNS_HELPER_PROBLEMS.TARGET_ADDRESS]: () =>
    m['site.tools.dnsRecordHelper.problemTargetAddress'](),
  [DNS_HELPER_PROBLEMS.PRIORITY_SHAPE]: () =>
    m['site.tools.dnsRecordHelper.problemPriorityShape']({
      most: homepageCount(DNS_HELPER_PRIORITY_MOST),
    }),
  [DNS_HELPER_PROBLEMS.DOMAIN_SHAPE]: () => m['site.tools.dnsRecordHelper.problemDomainShape'](),
  [DNS_HELPER_PROBLEMS.ZONE_SHAPE]: () => m['site.tools.dnsRecordHelper.problemZoneShape'](),
  [DNS_HELPER_PROBLEMS.ZONE_APART]: ({ domain }) =>
    m['site.tools.dnsRecordHelper.problemZoneApart']({ domain }),
  [DNS_HELPER_PROBLEMS.HELD_SHAPE]: () => m['site.tools.dnsRecordHelper.problemHeldShape'](),
}

export const DNS_HELPER_EMPTY_TROUBLE: DnsHelperEmpty = {
  title: () => m['site.tools.dnsRecordHelper.emptyTroubleTitle'](),
  line: () => m['site.tools.dnsRecordHelper.emptyTroubleLine'](),
}

export const DNS_HELPER_EMPTY_PROVIDER: DnsHelperEmpty = {
  title: () => m['site.tools.dnsRecordHelper.emptyProviderTitle'](),
  line: () => m['site.tools.dnsRecordHelper.emptyProviderLine'](),
}

export const DNS_HELPER_EMPTY_VALUE: DnsHelperEmpty = {
  title: () => m['site.tools.dnsRecordHelper.emptyValueTitle'](),
  line: () => m['site.tools.dnsRecordHelper.emptyValueLine'](),
}

export const DNS_HELPER_EMPTY_FIELDS: Partial<Record<DnsHelperField, DnsHelperEmpty>> = {
  [DNS_HELPER_FIELDS.VALUE]: DNS_HELPER_EMPTY_VALUE,
  [DNS_HELPER_FIELDS.PRIORITY]: {
    title: () => m['site.tools.dnsRecordHelper.emptyPriorityTitle'](),
    line: () => m['site.tools.dnsRecordHelper.emptyPriorityLine'](),
  },
  [DNS_HELPER_FIELDS.HOST]: {
    title: () => m['site.tools.dnsRecordHelper.emptyHostTitle'](),
    line: () => m['site.tools.dnsRecordHelper.emptyHostLine'](),
  },
  [DNS_HELPER_FIELDS.DOMAIN]: {
    title: () => m['site.tools.dnsRecordHelper.emptyDomainTitle'](),
    line: () => m['site.tools.dnsRecordHelper.emptyDomainLine'](),
  },
  [DNS_HELPER_FIELDS.ZONE]: {
    title: () => m['site.tools.dnsRecordHelper.emptyZoneTitle'](),
    line: () => m['site.tools.dnsRecordHelper.emptyZoneLine'](),
  },
}

export const DNS_HELPER_NOTE_FACES: Record<DnsHelperNote, DnsHelperNoteFace> = {
  [DNS_HELPER_NOTES.OTHER_DOMAIN]: {
    kind: SITE_TOOL_FINDING_KINDS.BAD,
    title: () => m['site.tools.dnsRecordHelper.noteOtherDomainTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteOtherDomainLine'](facts),
  },
  [DNS_HELPER_NOTES.DKIM_HOST]: {
    kind: SITE_TOOL_FINDING_KINDS.BAD,
    title: () => m['site.tools.dnsRecordHelper.noteDkimHostTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteDkimHostLine'](facts),
  },
  [DNS_HELPER_NOTES.DMARC_HOST]: {
    kind: SITE_TOOL_FINDING_KINDS.BAD,
    title: () => m['site.tools.dnsRecordHelper.noteDmarcHostTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteDmarcHostLine'](facts),
  },
  [DNS_HELPER_NOTES.SPF_UNKNOWN]: {
    kind: SITE_TOOL_FINDING_KINDS.BAD,
    title: (facts) => m['site.tools.dnsRecordHelper.noteSpfUnknownTitle'](facts),
    line: () => m['site.tools.dnsRecordHelper.noteSpfUnknownLine'](),
  },
  [DNS_HELPER_NOTES.SPF_OVER]: {
    kind: SITE_TOOL_FINDING_KINDS.BAD,
    title: (facts) => m['site.tools.dnsRecordHelper.noteSpfOverTitle'](facts),
    line: () => m['site.tools.dnsRecordHelper.noteSpfOverLine'](),
  },
  [DNS_HELPER_NOTES.SPF_OPEN]: {
    kind: SITE_TOOL_FINDING_KINDS.BAD,
    title: (facts) => m['site.tools.dnsRecordHelper.noteSpfOpenTitle'](facts),
    line: () => m['site.tools.dnsRecordHelper.noteSpfOpenLine'](),
  },
  [DNS_HELPER_NOTES.SPF_TWO]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: (facts) => m['site.tools.dnsRecordHelper.noteSpfTwoTitle'](facts),
    line: () => m['site.tools.dnsRecordHelper.noteSpfTwoLine'](),
  },
  [DNS_HELPER_NOTES.SPF_REPLACE]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.dnsRecordHelper.noteSpfReplaceTitle'](),
    line: () => m['site.tools.dnsRecordHelper.noteSpfReplaceLine'](),
  },
  [DNS_HELPER_NOTES.SPF_LOOK]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.dnsRecordHelper.noteSpfLookTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteSpfLookLine'](facts),
  },
  [DNS_HELPER_NOTES.HOST_FULL]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.dnsRecordHelper.noteHostFullTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteHostFullLine'](facts),
  },
  [DNS_HELPER_NOTES.ZONE_TWICE]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.dnsRecordHelper.noteZoneTwiceTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteZoneTwiceLine'](facts),
  },
  [DNS_HELPER_NOTES.FULL_WANTED]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: (facts) => m['site.tools.dnsRecordHelper.noteFullWantedTitle'](facts),
    line: (facts) => m['site.tools.dnsRecordHelper.noteFullWantedLine'](facts),
  },
  [DNS_HELPER_NOTES.SUBDOMAIN]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.dnsRecordHelper.noteSubdomainTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteSubdomainLine'](facts),
  },
  [DNS_HELPER_NOTES.ROOT_EMPTY]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: (facts) => m['site.tools.dnsRecordHelper.noteRootEmptyTitle'](facts),
    line: (facts) => m['site.tools.dnsRecordHelper.noteRootEmptyLine'](facts),
  },
  [DNS_HELPER_NOTES.ROOT_SIGN]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: (facts) => m['site.tools.dnsRecordHelper.noteRootSignTitle'](facts),
    line: (facts) => m['site.tools.dnsRecordHelper.noteRootSignLine'](facts),
  },
  [DNS_HELPER_NOTES.PRIORITY_IN_VALUE]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: (facts) => m['site.tools.dnsRecordHelper.notePriorityInValueTitle'](facts),
    line: (facts) => m['site.tools.dnsRecordHelper.notePriorityInValueLine'](facts),
  },
  [DNS_HELPER_NOTES.PRIORITY_OWN]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.dnsRecordHelper.notePriorityOwnTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.notePriorityOwnLine'](facts),
  },
  [DNS_HELPER_NOTES.DOT]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.dnsRecordHelper.noteDotTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteDotLine'](facts),
  },
  [DNS_HELPER_NOTES.PROXY]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.dnsRecordHelper.noteProxyTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteProxyLine'](facts),
  },
  [DNS_HELPER_NOTES.CNAME_ROOT]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.dnsRecordHelper.noteCnameRootTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteCnameRootLine'](facts),
  },
  [DNS_HELPER_NOTES.TOO_LONG]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: (facts) => m['site.tools.dnsRecordHelper.noteTooLongTitle'](facts),
    line: (facts) => m['site.tools.dnsRecordHelper.noteTooLongLine'](facts),
  },
  [DNS_HELPER_NOTES.SPF_TIGHTER]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: (facts) => m['site.tools.dnsRecordHelper.noteSpfTighterTitle'](facts),
    line: (facts) => m['site.tools.dnsRecordHelper.noteSpfTighterLine'](facts),
  },
  [DNS_HELPER_NOTES.SPF_AFTER_ALL]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.dnsRecordHelper.noteSpfAfterAllTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteSpfAfterAllLine'](facts),
  },
  [DNS_HELPER_NOTES.SPF_PTR]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.dnsRecordHelper.noteSpfPtrTitle'](),
    line: () => m['site.tools.dnsRecordHelper.noteSpfPtrLine'](),
  },
  [DNS_HELPER_NOTES.SPF_NO_ALL]: {
    kind: SITE_TOOL_FINDING_KINDS.WARN,
    title: () => m['site.tools.dnsRecordHelper.noteSpfNoAllTitle'](),
    line: () => m['site.tools.dnsRecordHelper.noteSpfNoAllLine'](),
  },
  [DNS_HELPER_NOTES.PIECES]: {
    kind: SITE_TOOL_FINDING_KINDS.INFO,
    title: (facts) => m['site.tools.dnsRecordHelper.notePiecesTitle'](facts),
    line: (facts) => m['site.tools.dnsRecordHelper.notePiecesLine'](facts),
  },
  [DNS_HELPER_NOTES.WHOLE]: {
    kind: SITE_TOOL_FINDING_KINDS.INFO,
    title: () => m['site.tools.dnsRecordHelper.noteWholeTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteWholeLine'](facts),
  },
  [DNS_HELPER_NOTES.QUOTES]: {
    kind: SITE_TOOL_FINDING_KINDS.INFO,
    title: () => m['site.tools.dnsRecordHelper.noteQuotesTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteQuotesLine'](facts),
  },
  [DNS_HELPER_NOTES.QUOTES_OFF]: {
    kind: SITE_TOOL_FINDING_KINDS.INFO,
    title: () => m['site.tools.dnsRecordHelper.noteQuotesOffTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteQuotesOffLine'](facts),
  },
  [DNS_HELPER_NOTES.DOT_OFF]: {
    kind: SITE_TOOL_FINDING_KINDS.INFO,
    title: () => m['site.tools.dnsRecordHelper.noteDotOffTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteDotOffLine'](facts),
  },
  [DNS_HELPER_NOTES.HOST_ZONE]: {
    kind: SITE_TOOL_FINDING_KINDS.INFO,
    title: () => m['site.tools.dnsRecordHelper.noteHostZoneTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteHostZoneLine'](facts),
  },
  [DNS_HELPER_NOTES.HOST_NONE]: {
    kind: SITE_TOOL_FINDING_KINDS.INFO,
    title: () => m['site.tools.dnsRecordHelper.noteHostNoneTitle'](),
    line: () => m['site.tools.dnsRecordHelper.noteHostNoneLine'](),
  },
  [DNS_HELPER_NOTES.CLEANED]: {
    kind: SITE_TOOL_FINDING_KINDS.INFO,
    title: () => m['site.tools.dnsRecordHelper.noteCleanedTitle'](),
    line: () => m['site.tools.dnsRecordHelper.noteCleanedLine'](),
  },
  [DNS_HELPER_NOTES.SPF_KEPT]: {
    kind: SITE_TOOL_FINDING_KINDS.INFO,
    title: (facts) => m['site.tools.dnsRecordHelper.noteSpfKeptTitle'](facts),
    line: (facts) => m['site.tools.dnsRecordHelper.noteSpfKeptLine'](facts),
  },
  [DNS_HELPER_NOTES.SPF_TURNED]: {
    kind: SITE_TOOL_FINDING_KINDS.INFO,
    title: () => m['site.tools.dnsRecordHelper.noteSpfTurnedTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteSpfTurnedLine'](facts),
  },
  [DNS_HELPER_NOTES.SPF_IDLE]: {
    kind: SITE_TOOL_FINDING_KINDS.INFO,
    title: () => m['site.tools.dnsRecordHelper.noteSpfIdleTitle'](),
    line: () => m['site.tools.dnsRecordHelper.noteSpfIdleLine'](),
  },
  [DNS_HELPER_NOTES.SPF_COUNT]: {
    kind: SITE_TOOL_FINDING_KINDS.INFO,
    title: (facts) => m['site.tools.dnsRecordHelper.noteSpfCountTitle'](facts),
    line: () => m['site.tools.dnsRecordHelper.noteSpfCountLine'](),
  },
  [DNS_HELPER_NOTES.SPF_SAME]: {
    kind: SITE_TOOL_FINDING_KINDS.GOOD,
    title: () => m['site.tools.dnsRecordHelper.noteSpfSameTitle'](),
    line: () => m['site.tools.dnsRecordHelper.noteSpfSameLine'](),
  },
  [DNS_HELPER_NOTES.READY]: {
    kind: SITE_TOOL_FINDING_KINDS.GOOD,
    title: () => m['site.tools.dnsRecordHelper.noteReadyTitle'](),
    line: (facts) => m['site.tools.dnsRecordHelper.noteReadyLine'](facts),
  },
}

export const DNS_HELPER_LONG_KEY: string =
  'v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA2nJ3OIVaX9PvQK4rnlUDCKGNOrLW9mm/Tn5bXKQbItTG3WN6P7RPM4It2CD6G7eeaFEnj1r9Gge1p3GmyS255dA2PDTHPRRAd2HfXGTATcbSHWYtsuMIP8Z9pyVVaD7EL4BChtLlMdPSjPSMThFtE77E+7YRo7a8i77gFLnf/1HxQ4ndVKwJp9LxfQLzzriJP7d0cfOjvYXdMdC44axoq6rx23JqbmmeItRjBbBo67KSlXa6SuCGMCowOF5oRrHrL+arXa8TlPx91hzuQO77j7TvHGYnr8Z4+okJjd9DPlur0VsXZXSQSz3QjAc7lB/TD5EhVl5sNC8MveNM8VCc8wIDAQAB'

export const DNS_HELPER_EXAMPLES: DnsHelperExample[] = [
  {
    id: 'key',
    label: () => m['site.tools.dnsRecordHelper.exampleKey'](),
    provider: DNS_ROUTE_53.id,
    texts: {
      ...DNS_HELPER_BLANK,
      host: 'key1._domainkey.mail.example.com',
      value: DNS_HELPER_LONG_KEY,
      domain: 'mail.example.com',
      zone: 'example.com',
    },
  },
  {
    id: 'spf',
    label: () => m['site.tools.dnsRecordHelper.exampleSpf'](),
    provider: DNS_CLOUDFLARE.id,
    texts: {
      ...DNS_HELPER_BLANK,
      host: DNS_ROOT_HOST,
      value: 'v=spf1 include:spf.example.net ~all',
      domain: 'example.com',
      held: 'v=spf1 mx include:_spf.example.org -all',
    },
  },
  {
    id: 'mail',
    label: () => m['site.tools.dnsRecordHelper.exampleMail'](),
    provider: DNS_GOOGLE_CLOUD.id,
    texts: {
      ...DNS_HELPER_BLANK,
      type: DNS_MX,
      host: DNS_ROOT_HOST,
      value: 'mx.example.net',
      priority: '10',
      domain: 'mail.example.com',
      zone: 'example.com',
    },
  },
]

export const dnsHelperExamples = (): SiteToolExample[] =>
  DNS_HELPER_EXAMPLES.map(({ id, label }) => ({ id, label: label() }))

export const dnsHelperGuidePath = ({ id }: DnsProvider): string => {
  const head = DOCS_DNS_HEADS[id]
  return docsPagePath(head ? head.slug : DOCS_HEADS.DNS.slug)
}

export const DNS_HELPER_SOURCE_NAMES: Record<SpfTermSource, () => string> = {
  [SPF_TERM_SOURCES.HELD]: () => m['site.tools.dnsRecordHelper.termsHeld'](),
  [SPF_TERM_SOURCES.ADDED]: () => m['site.tools.dnsRecordHelper.termsAdded'](),
  [SPF_TERM_SOURCES.BOTH]: () => m['site.tools.dnsRecordHelper.termsBoth'](),
}

export const dnsHelperTermsHead = (): string[] => [
  m['site.tools.dnsRecordHelper.termsTerm'](),
  m['site.tools.dnsRecordHelper.termsFrom'](),
  m['site.tools.dnsRecordHelper.termsCost'](),
]

const guideOf = (provider: DnsProvider): string => {
  const head = DOCS_DNS_HEADS[provider.id]
  if (!head) return provider.name
  const tag = docsTagOf(head.slug)
  return `<${tag}>${provider.name}</${tag}>`
}

const keyFor = ({ id, pieces }: DnsProvider): string => {
  const limit = DNS_HELPER_TRAITS[id]?.limit
  if (limit && limit < DNS_HELPER_LONG_KEY.length) {
    return m['site.tools.dnsRecordHelper.keyLimit']({ count: homepageCount(limit) })
  }
  return pieces
    ? m['site.tools.dnsRecordHelper.keyPieces']()
    : m['site.tools.dnsRecordHelper.keyWhole']()
}

export const dnsHelperProvidersRest = (): string =>
  m['site.tools.dnsRecordHelper.providersRest']({
    count: homepageCount(DNS_HELPER_PROVIDERS.length),
    date: dashboardLongDay(DOCS_DNS_READ_ON),
  })

export const dnsHelperProvidersHead = (): string[] => [
  m['site.tools.dnsRecordHelper.providersProvider'](),
  m['site.tools.dnsRecordHelper.providersName'](),
  m['site.tools.dnsRecordHelper.providersRoot'](),
  m['site.tools.dnsRecordHelper.providersText'](),
  m['site.tools.dnsRecordHelper.providersMail'](),
  m['site.tools.dnsRecordHelper.providersDot'](),
  m['site.tools.dnsRecordHelper.providersKey'](),
]

export const dnsHelperProvidersRows = (): string[][] =>
  DNS_HELPER_PROVIDERS.map((provider) => [
    guideOf(provider),
    provider.fields.name,
    provider.root ? `\`${provider.root}\`` : m['site.tools.dnsRecordHelper.leaveEmpty'](),
    provider.quotes
      ? m['site.tools.dnsRecordHelper.inQuotes']({ label: provider.fields.value })
      : provider.fields.value,
    provider.fields.priority ?? m['site.tools.dnsRecordHelper.inFront'](),
    provider.dot
      ? m['site.tools.dnsRecordHelper.dotNeeded']()
      : m['site.tools.dnsRecordHelper.dotNo'](),
    keyFor(provider),
  ])

export const dnsHelperSpfHead = (): string[] => [
  m['site.tools.dnsRecordHelper.spfTerm'](),
  m['site.tools.dnsRecordHelper.spfWho'](),
  m['site.tools.dnsRecordHelper.spfCost'](),
]

export const dnsHelperSpfRows = (): string[][] => [
  [
    'include:spf.example.net',
    m['site.tools.dnsRecordHelper.spfInclude'](),
    m['site.tools.dnsRecordHelper.costInside'](),
  ],
  ['a', m['site.tools.dnsRecordHelper.spfA'](), m['site.tools.dnsRecordHelper.costOne']()],
  ['mx', m['site.tools.dnsRecordHelper.spfMx'](), m['site.tools.dnsRecordHelper.costOne']()],
  [
    'exists:%{i}.spf.example.net',
    m['site.tools.dnsRecordHelper.spfExists'](),
    m['site.tools.dnsRecordHelper.costOne'](),
  ],
  ['ptr', m['site.tools.dnsRecordHelper.spfPtr'](), m['site.tools.dnsRecordHelper.costOne']()],
  [
    'redirect=_spf.example.com',
    m['site.tools.dnsRecordHelper.spfRedirect'](),
    m['site.tools.dnsRecordHelper.costInside'](),
  ],
  [
    'ip4:192.0.2.0/24',
    m['site.tools.dnsRecordHelper.spfAddress'](),
    m['site.tools.dnsRecordHelper.none'](),
  ],
  [
    'ip6:2001:db8::/32',
    m['site.tools.dnsRecordHelper.spfAddress'](),
    m['site.tools.dnsRecordHelper.none'](),
  ],
  ['~all', m['site.tools.dnsRecordHelper.spfAll'](), m['site.tools.dnsRecordHelper.none']()],
]

export const DNS_HELPER_STEPS: HomepageFact[] = [
  {
    id: 'paste',
    icon: ClipboardText,
    title: () => m['site.tools.dnsRecordHelper.stepPasteTitle'](),
    line: () => m['site.tools.dnsRecordHelper.stepPasteLine'](),
  },
  {
    id: 'domain',
    icon: Globe,
    title: () => m['site.tools.dnsRecordHelper.stepDomainTitle'](),
    line: () => m['site.tools.dnsRecordHelper.stepDomainLine'](),
  },
  {
    id: 'provider',
    icon: Signpost,
    title: () => m['site.tools.dnsRecordHelper.stepProviderTitle'](),
    line: () =>
      m['site.tools.dnsRecordHelper.stepProviderLine']({
        count: homepageCount(DNS_HELPER_PROVIDERS.length),
      }),
  },
  {
    id: 'copy',
    icon: CopySimple,
    title: () => m['site.tools.dnsRecordHelper.stepCopyTitle'](),
    line: () => m['site.tools.dnsRecordHelper.stepCopyLine'](),
  },
]

export const SITE_TOOL_DNS_RECORD_HELPER_COPY: SiteToolCopy = {
  id: SITE_TOOL_IDS.DNS_RECORD_HELPER,
  lead: () => m['site.tools.dnsRecordHelper.lead'](),
  rest: () => m['site.tools.dnsRecordHelper.rest'](),
  stepsLead: () => m['site.tools.dnsRecordHelper.stepsLead'](),
  stepsRest: () => m['site.tools.dnsRecordHelper.stepsRest'](),
  steps: DNS_HELPER_STEPS,
  questions: () => [
    {
      q: m['site.tools.dnsRecordHelper.nameQ'](),
      a: m['site.tools.dnsRecordHelper.nameA']({
        count: homepageCount(DNS_HELPER_PROVIDERS.length),
      }),
    },
    {
      q: m['site.tools.dnsRecordHelper.rootQ'](),
      a: m['site.tools.dnsRecordHelper.rootA']({
        empty: namesOf(({ root }) => !root),
        written: namesOf(({ root }) => Boolean(root) && root !== DNS_ROOT_HOST),
      }),
    },
    { q: m['site.tools.dnsRecordHelper.twoQ'](), a: m['site.tools.dnsRecordHelper.twoA']() },
    {
      q: m['site.tools.dnsRecordHelper.lookupsQ'](),
      a: m['site.tools.dnsRecordHelper.lookupsA'](),
    },
    {
      q: m['site.tools.dnsRecordHelper.piecesQ'](),
      a: m['site.tools.dnsRecordHelper.piecesA']({ names: namesOf(({ pieces }) => pieces) }),
    },
    {
      q: m['site.tools.dnsRecordHelper.mailQ'](),
      a: m['site.tools.dnsRecordHelper.mailA']({
        names: namesOf(({ fields }) => !fields.priority),
      }),
    },
  ],
  more: () => [
    {
      id: 'hub',
      to: docsPagePath(DOCS_HEADS.DNS.slug),
      title: m['site.tools.dnsRecordHelper.moreHubTitle'](),
      lede: m['site.tools.dnsRecordHelper.moreHubLine'](),
      icon: Signpost,
    },
    {
      id: 'not-found',
      to: BLOG_LINKS.postNotFound ?? '',
      title: m['site.tools.dnsRecordHelper.moreNotFoundTitle'](),
      lede: m['site.tools.dnsRecordHelper.moreNotFoundLine'](),
      icon: ClockCountdown,
    },
    {
      id: 'domains',
      to: docsPagePath(DOCS_HEADS.DOMAINS.slug),
      title: m['site.tools.dnsRecordHelper.moreDomainsTitle'](),
      lede: m['site.tools.dnsRecordHelper.moreDomainsLine']({ product: PRODUCT_NAME }),
      icon: GlobeSimple,
    },
    {
      id: 'startups',
      to: BLOG_LINKS.postStartups ?? '',
      title: m['site.tools.dnsRecordHelper.moreStartupsTitle'](),
      lede: m['site.tools.dnsRecordHelper.moreStartupsLine'](),
      icon: ChartBar,
    },
  ],
}

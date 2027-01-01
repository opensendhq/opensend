import type {
  DnsHelperFields,
  DnsHelperHostWays,
  DnsHelperKinds,
  DnsHelperNotes,
  DnsHelperProblems,
  DnsHelperRowFields,
  DnsHelperTexts,
  DnsHelperTraits,
  SpfTermSources,
} from '@/types/interfaces/site-tool-dns-record-helper'
import {
  DNS_AZURE,
  DNS_CLOUDFLARE,
  DNS_DNSIMPLE,
  DNS_GOOGLE_CLOUD,
  DNS_HETZNER,
  DNS_NETLIFY,
  DNS_ROUTE_53,
} from '@/constants/dns-providers-clouds'
import type { DnsHelperNote, DnsHelperRowField } from '@/types/types/site-tool-dns-record-helper'
import { DNS_GODADDY, DNS_NAMECHEAP } from '@/constants/dns-providers-registrars'
import { DNS_CNAME, DNS_MX, DNS_TXT } from '@/constants/dns-names'
import type { DnsProvider } from '@/types/interfaces/docs-dns'
import { DNS_PROVIDERS } from '@/constants/dns-providers'
import { valuesOf } from '@repo/api/constants/sets'

export const DNS_HELPER_LOCALE: string = 'en'

export const DNS_HELPER_PROVIDERS: DnsProvider[] = [...DNS_PROVIDERS].sort((one, other) =>
  one.name.localeCompare(other.name, DNS_HELPER_LOCALE),
)

export const DNS_HELPER_TRAITS: Record<string, DnsHelperTraits> = {
  [DNS_CLOUDFLARE.id]: { limit: 4096, proxied: true },
  [DNS_ROUTE_53.id]: { limit: 4000 },
  [DNS_GOOGLE_CLOUD.id]: { limit: 1000 },
  [DNS_AZURE.id]: { limit: 4096 },
  [DNS_NETLIFY.id]: { limit: 255 },
  [DNS_HETZNER.id]: { limit: 4096 },
  [DNS_DNSIMPLE.id]: { limit: 1000 },
  [DNS_GODADDY.id]: { limit: 1024, spfLimit: 512 },
  [DNS_NAMECHEAP.id]: { limit: 2500 },
}

export const DNS_HELPER_FIELDS: DnsHelperFields = {
  HOST: 'host',
  VALUE: 'value',
  PRIORITY: 'priority',
  DOMAIN: 'domain',
  ZONE: 'zone',
  HELD: 'held',
}

export const DNS_HELPER_PROBLEMS: DnsHelperProblems = {
  HOST_SHAPE: 'host-shape',
  VALUE_SIZE: 'value-size',
  TARGET_SHAPE: 'target-shape',
  TARGET_ADDRESS: 'target-address',
  PRIORITY_SHAPE: 'priority-shape',
  DOMAIN_SHAPE: 'domain-shape',
  ZONE_SHAPE: 'zone-shape',
  ZONE_APART: 'zone-apart',
  HELD_SHAPE: 'held-shape',
}

export const DNS_HELPER_KINDS: DnsHelperKinds = {
  SPF: 'spf',
  DKIM: 'dkim',
  DMARC: 'dmarc',
  OTHER: 'other',
}

export const DNS_HELPER_HOST_WAYS: DnsHelperHostWays = {
  ROOT: 'root',
  DOMAIN: 'domain',
  ZONE: 'zone',
  FULL: 'full',
  TWICE: 'twice',
}

export const DNS_HELPER_NOTES: DnsHelperNotes = {
  OTHER_DOMAIN: 'other-domain',
  DKIM_HOST: 'dkim-host',
  DMARC_HOST: 'dmarc-host',
  SPF_UNKNOWN: 'spf-unknown',
  SPF_OVER: 'spf-over',
  SPF_OPEN: 'spf-open',
  SPF_TWO: 'spf-two',
  SPF_REPLACE: 'spf-replace',
  SPF_LOOK: 'spf-look',
  HOST_FULL: 'host-full',
  ZONE_TWICE: 'zone-twice',
  FULL_WANTED: 'full-wanted',
  SUBDOMAIN: 'subdomain',
  ROOT_EMPTY: 'root-empty',
  ROOT_SIGN: 'root-sign',
  PRIORITY_IN_VALUE: 'priority-in-value',
  PRIORITY_OWN: 'priority-own',
  DOT: 'dot',
  PROXY: 'proxy',
  CNAME_ROOT: 'cname-root',
  TOO_LONG: 'too-long',
  SPF_TIGHTER: 'spf-tighter',
  SPF_AFTER_ALL: 'spf-after-all',
  SPF_PTR: 'spf-ptr',
  SPF_NO_ALL: 'spf-no-all',
  PIECES: 'pieces',
  WHOLE: 'whole',
  QUOTES: 'quotes',
  QUOTES_OFF: 'quotes-off',
  DOT_OFF: 'dot-off',
  HOST_ZONE: 'host-zone',
  HOST_NONE: 'host-none',
  CLEANED: 'cleaned',
  SPF_KEPT: 'spf-kept',
  SPF_TURNED: 'spf-turned',
  SPF_IDLE: 'spf-idle',
  SPF_COUNT: 'spf-count',
  SPF_SAME: 'spf-same',
  READY: 'ready',
}

export const DNS_HELPER_NOTE_ORDER: DnsHelperNote[] = valuesOf(DNS_HELPER_NOTES)

export const DNS_HELPER_BLANK: DnsHelperTexts = {
  type: DNS_TXT,
  host: '',
  value: '',
  priority: '',
  domain: '',
  zone: '',
  held: '',
}

export const DNS_HELPER_TEXT_LIMIT: number = 10_000

export const DNS_HELPER_NAME_TEXT: number = 1_000

export const DNS_HELPER_NAME_LENGTH: number = 253

export const DNS_HELPER_PRIORITY_MOST: number = 65_535

export const DNS_HELPER_PRIORITY_LIKELY: number = 100

export const DNS_HELPER_SHOWN: number = 60

export const DNS_HELPER_MORE: string = '...'

export const DNS_HELPER_DKIM_LABEL: string = '_domainkey'

export const DNS_HELPER_DMARC_LABEL: string = '_dmarc'

export const DNS_HELPER_LABEL: RegExp =
  /^(?:\*|[\p{L}\p{N}_](?:[\p{L}\p{N}_-]{0,61}[\p{L}\p{N}_])?)$/u

export const DNS_HELPER_NUMBER: RegExp = /^\d{1,5}$/

export const DNS_HELPER_DIGITS: RegExp = /^\d+$/

export const DNS_HELPER_IP: RegExp = /^\d{1,3}(?:\.\d{1,3}){3}$/

export const DNS_HELPER_SCHEME: RegExp = /^[a-z][a-z0-9+.-]*:\/\//

export const DNS_HELPER_NAME_WRAP: RegExp = /^["'`<(\s]+|["'`>)\s]+$/g

export const DNS_HELPER_HIDDEN: RegExp = /[\u00ad\u200b-\u200f\u202a-\u202e\u2060\ufeff]/g

export const DNS_HELPER_WIDE_SPACE: RegExp = /[\u00a0\u2000-\u200a\u202f\u205f\u3000]/g

export const DNS_HELPER_ODD: RegExp =
  /[\u00a0\u00ad\u2000-\u200f\u202a-\u202f\u205f\u2060\u3000\ufeff]/

export const DNS_HELPER_CURLY_QUOTES: RegExp = /[\u201c-\u201f\u00ab\u00bb]/g

export const DNS_HELPER_BREAK: RegExp = /[\r\n\u2028\u2029]/

export const DNS_HELPER_BREAKS: RegExp = /[\r\n\u2028\u2029]+/

export const DNS_HELPER_SPACES: RegExp = /\s+/

export const DNS_HELPER_CELLS: RegExp = /[\t\r\n\u2028\u2029]+/

export const DNS_HELPER_ESCAPE: RegExp = /\\(.)/g

export const DNS_HELPER_QUOTE: RegExp = /"/g

export const DNS_HELPER_QUOTE_GAP: RegExp = /"\s*"/g

export const DNS_HELPER_SPF_START: RegExp = /^v=spf1(?:\s|$)/i

export const DNS_HELPER_DMARC_START: RegExp = /^v\s*=\s*dmarc1\b/i

export const DNS_HELPER_DKIM_START: RegExp =
  /^(?:v\s*=\s*dkim1\b|k\s*=\s*(?:rsa|ed25519)\b|p\s*=\s*(?!none\b|quarantine\b|reject\b)[a-z0-9+/]{8})/i

export const DNS_HELPER_KEY_TAG: RegExp = /^\s*p\s*=/i

export const DNS_HELPER_MAIL_VALUE: RegExp = /^\d{1,5}\s+[a-z0-9_-]+(?:\.[a-z0-9_-]+)+\.?$/i

export const DNS_HELPER_SECOND_LEVELS: string[] = [
  'ac',
  'co',
  'com',
  'edu',
  'go',
  'gob',
  'gov',
  'ne',
  'net',
  'nom',
  'or',
  'org',
]

export const DNS_HELPER_COUNTRY_LENGTH: number = 2

export const DNS_HELPER_ENDINGS: string[] = ['com', 'net', 'org']

export const DNS_HELPER_ROW_TYPES: Record<string, string> = {
  txt: DNS_TXT,
  mx: DNS_MX,
  cname: DNS_CNAME,
}

export const DNS_HELPER_ROW_TYPE: RegExp = /^(txt|mx|cname)(?:\s+records?)?$/i

export const DNS_HELPER_ROW_FIELDS: DnsHelperRowFields = {
  TYPE: 'type',
  HOST: 'host',
  VALUE: 'value',
  PRIORITY: 'priority',
  OTHER: 'other',
}

export const DNS_HELPER_ROW_LABELS: Record<string, DnsHelperRowField> = {
  type: DNS_HELPER_ROW_FIELDS.TYPE,
  'record type': DNS_HELPER_ROW_FIELDS.TYPE,
  host: DNS_HELPER_ROW_FIELDS.HOST,
  'host name': DNS_HELPER_ROW_FIELDS.HOST,
  hostname: DNS_HELPER_ROW_FIELDS.HOST,
  name: DNS_HELPER_ROW_FIELDS.HOST,
  'record name': DNS_HELPER_ROW_FIELDS.HOST,
  subdomain: DNS_HELPER_ROW_FIELDS.HOST,
  value: DNS_HELPER_ROW_FIELDS.VALUE,
  'record value': DNS_HELPER_ROW_FIELDS.VALUE,
  'txt value': DNS_HELPER_ROW_FIELDS.VALUE,
  content: DNS_HELPER_ROW_FIELDS.VALUE,
  data: DNS_HELPER_ROW_FIELDS.VALUE,
  answer: DNS_HELPER_ROW_FIELDS.VALUE,
  'points to': DNS_HELPER_ROW_FIELDS.VALUE,
  target: DNS_HELPER_ROW_FIELDS.VALUE,
  destination: DNS_HELPER_ROW_FIELDS.VALUE,
  'mail server': DNS_HELPER_ROW_FIELDS.VALUE,
  priority: DNS_HELPER_ROW_FIELDS.PRIORITY,
  preference: DNS_HELPER_ROW_FIELDS.PRIORITY,
  ttl: DNS_HELPER_ROW_FIELDS.OTHER,
  status: DNS_HELPER_ROW_FIELDS.OTHER,
}

export const DNS_HELPER_ROW_LABEL_END: RegExp = /[:\t]/

export const DNS_HELPER_ROW_SKIPPED: string[] = [
  'active',
  'auto',
  'automatic',
  'copy',
  'default',
  'dkim',
  'dmarc',
  'failed',
  'in',
  'none',
  'pending',
  'spf',
  'verified',
]

export const DNS_HELPER_ROW_WORDS: number = 6

export const DNS_HELPER_ROW_CELLS: number = 24

export const DNS_HELPER_ROW_CLASS: string = 'in'

export const SPF_VERSION: string = 'v=spf1'

export const SPF_LOOKUP_LIMIT: number = 10

export const SPF_ALL: string = 'all'

export const SPF_INCLUDE: string = 'include'

export const SPF_REDIRECT: string = 'redirect'

export const SPF_EXP: string = 'exp'

export const SPF_PTR: string = 'ptr'

export const SPF_IP4: string = 'ip4'

export const SPF_IP6: string = 'ip6'

export const SPF_EXISTS: string = 'exists'

export const SPF_LOOKUP_TERMS: string[] = [
  SPF_INCLUDE,
  'a',
  'mx',
  SPF_PTR,
  SPF_EXISTS,
  SPF_REDIRECT,
]

export const SPF_MECHANISMS: string[] = [
  SPF_ALL,
  SPF_INCLUDE,
  'a',
  'mx',
  SPF_PTR,
  SPF_IP4,
  SPF_IP6,
  SPF_EXISTS,
]

export const SPF_MODIFIERS: string[] = [SPF_REDIRECT, SPF_EXP]

export const SPF_NEEDS_DOMAIN: string[] = [SPF_INCLUDE, SPF_EXISTS]

export const SPF_PASS: string = '+'

export const SPF_TERM: RegExp = /^([+\-~?]?)([a-z][a-z0-9_.-]*)(?:([:=/])([\s\S]*))?$/i

export const SPF_IP4_SHAPE: RegExp =
  /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\/(?:3[0-2]|[12]?\d))?$/

export const SPF_IP6_SHAPE: RegExp = /^(?=[^:]*:)[0-9a-f:.]+(?:\/\d{1,3})?$/i

export const SPF_TERM_SOURCES: SpfTermSources = {
  HELD: 'held',
  ADDED: 'added',
  BOTH: 'both',
}

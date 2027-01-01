import type {
  DnsHelperField,
  DnsHelperHostWay,
  DnsHelperKind,
  DnsHelperNote,
  DnsHelperSay,
  DnsHelperTroubles,
  SpfTermSource,
} from '@/types/types/site-tool-dns-record-helper'
import type { DnsProvider, DnsRecord, DnsTyped } from '@/types/interfaces/docs-dns'
import type { SiteToolFindingKind } from '@/types/types/site-tools'
import type { HomepageIcon } from '@/types/types/homepage'

export interface DnsHelperFields {
  HOST: 'host'
  VALUE: 'value'
  PRIORITY: 'priority'
  DOMAIN: 'domain'
  ZONE: 'zone'
  HELD: 'held'
}

export interface DnsHelperTexts {
  type: string
  host: string
  value: string
  priority: string
  domain: string
  zone: string
  held: string
}

export interface DnsHelperProblems {
  HOST_SHAPE: 'host-shape'
  VALUE_SIZE: 'value-size'
  TARGET_SHAPE: 'target-shape'
  TARGET_ADDRESS: 'target-address'
  PRIORITY_SHAPE: 'priority-shape'
  DOMAIN_SHAPE: 'domain-shape'
  ZONE_SHAPE: 'zone-shape'
  ZONE_APART: 'zone-apart'
  HELD_SHAPE: 'held-shape'
}

export interface DnsHelperKinds {
  SPF: 'spf'
  DKIM: 'dkim'
  DMARC: 'dmarc'
  OTHER: 'other'
}

export interface DnsHelperHostWays {
  ROOT: 'root'
  DOMAIN: 'domain'
  ZONE: 'zone'
  FULL: 'full'
  TWICE: 'twice'
}

export interface DnsHelperNotes {
  OTHER_DOMAIN: 'other-domain'
  DKIM_HOST: 'dkim-host'
  DMARC_HOST: 'dmarc-host'
  SPF_UNKNOWN: 'spf-unknown'
  SPF_OVER: 'spf-over'
  SPF_OPEN: 'spf-open'
  SPF_TWO: 'spf-two'
  SPF_REPLACE: 'spf-replace'
  SPF_LOOK: 'spf-look'
  HOST_FULL: 'host-full'
  ZONE_TWICE: 'zone-twice'
  FULL_WANTED: 'full-wanted'
  SUBDOMAIN: 'subdomain'
  ROOT_EMPTY: 'root-empty'
  ROOT_SIGN: 'root-sign'
  PRIORITY_IN_VALUE: 'priority-in-value'
  PRIORITY_OWN: 'priority-own'
  DOT: 'dot'
  PROXY: 'proxy'
  CNAME_ROOT: 'cname-root'
  TOO_LONG: 'too-long'
  SPF_TIGHTER: 'spf-tighter'
  SPF_AFTER_ALL: 'spf-after-all'
  SPF_PTR: 'spf-ptr'
  SPF_NO_ALL: 'spf-no-all'
  PIECES: 'pieces'
  WHOLE: 'whole'
  QUOTES: 'quotes'
  QUOTES_OFF: 'quotes-off'
  DOT_OFF: 'dot-off'
  HOST_ZONE: 'host-zone'
  HOST_NONE: 'host-none'
  CLEANED: 'cleaned'
  SPF_KEPT: 'spf-kept'
  SPF_TURNED: 'spf-turned'
  SPF_IDLE: 'spf-idle'
  SPF_COUNT: 'spf-count'
  SPF_SAME: 'spf-same'
  READY: 'ready'
}

export interface DnsHelperHost {
  shown: string
  full: string
  way: DnsHelperHostWay
}

export interface DnsHelperValue {
  text: string
  priority: string
  quoted: boolean
  dotted: boolean
  mended: boolean
}

export interface DnsHelperReading {
  kind: DnsHelperKind
  record: DnsRecord
  host: DnsHelperHost
  value: DnsHelperValue
  domain: string
  zone: string
  domainGuessed: boolean
  zoneGuessed: boolean
  held: string[][]
  missing: DnsHelperField | null
  troubles: DnsHelperTroubles
}

export interface DnsHelperFacts {
  provider: string
  label: string
  valueLabel: string
  priorityLabel: string
  zone: string
  domain: string
  host: string
  name: string
  full: string
  doubled: string
  target: string
  length: string
  limit: string
  pieces: string
  records: string
  lookups: string
  most: string
  kept: string
  dropped: string
  moved: string
  unknown: string
  turned: string
  included: string
}

export interface DnsHelperAnswer {
  provider: DnsProvider
  type: string
  full: string
  typed: DnsTyped
  facts: DnsHelperFacts
  notes: DnsHelperNote[]
  spf: SpfJoined | null
}

export interface DnsHelperTraits {
  limit?: number
  spfLimit?: number
  proxied?: boolean
}

export interface DnsHelperRowFields {
  TYPE: 'type'
  HOST: 'host'
  VALUE: 'value'
  PRIORITY: 'priority'
  OTHER: 'other'
}

export interface DnsHelperRow {
  type: string
  host: string
  value: string
  priority: string
}

export interface SpfTermSources {
  HELD: 'held'
  ADDED: 'added'
  BOTH: 'both'
}

export interface SpfTerm {
  text: string
  mark: string
  name: string
  rest: string
  modifier: boolean
  known: boolean
  costs: boolean
  source: SpfTermSource
}

export interface SpfRecord {
  all: SpfTerm | null
  redirect: SpfTerm | null
  idle: boolean
  others: SpfTerm[]
  moved: SpfTerm[]
}

export interface SpfJoined {
  value: string
  terms: SpfTerm[]
  lookups: number
  fresh: number
  kept: string
  dropped: string
  replaced: string
  moved: string[]
  unknown: string[]
  turned: string
  included: string
  idle: boolean
  open: boolean
  ended: boolean
  ptr: boolean
}

export interface DnsHelperTypeFace {
  value: string
  icon: HomepageIcon
  host: () => string
  sample: () => string
}

export interface DnsHelperNoteFace {
  kind: SiteToolFindingKind
  title: DnsHelperSay
  line: DnsHelperSay
}

export interface DnsHelperEmpty {
  title: () => string
  line: () => string
}

export interface DnsHelperExample {
  id: string
  label: () => string
  provider: string
  texts: DnsHelperTexts
}

export interface DnsHelper {
  texts: DnsHelperTexts
  reading: DnsHelperReading
  provider: DnsProvider | null
  answer: DnsHelperAnswer | null
  begun: boolean
  setType: (type: string) => void
  setText: (field: DnsHelperField, text: string) => void
  setProvider: (id: string) => void
  pasteRow: (text: string) => boolean
  pickExample: (id: string) => void
  clear: () => void
}

export interface DnsRecordHelperPartProps {
  tool: DnsHelper
}

export interface DnsRecordHelperFieldProps {
  tool: DnsHelper
  field: DnsHelperField
  label: string
  placeholder: string
  hint?: string
  long?: boolean
  brief?: boolean
  row?: boolean
  numeric?: boolean
}

export interface DnsRecordHelperTermsProps {
  spf: SpfJoined
}

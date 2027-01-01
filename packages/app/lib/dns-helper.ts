import {
  DNS_HELPER_DKIM_LABEL,
  DNS_HELPER_DMARC_LABEL,
  DNS_HELPER_ENDINGS,
  DNS_HELPER_FIELDS,
  DNS_HELPER_HOST_WAYS,
  DNS_HELPER_IP,
  DNS_HELPER_KINDS,
  DNS_HELPER_MORE,
  DNS_HELPER_NOTE_ORDER,
  DNS_HELPER_NOTES,
  DNS_HELPER_NUMBER,
  DNS_HELPER_PRIORITY_MOST,
  DNS_HELPER_PROBLEMS,
  DNS_HELPER_PROVIDERS,
  DNS_HELPER_SHOWN,
  DNS_HELPER_TEXT_LIMIT,
  DNS_HELPER_TRAITS,
  SPF_LOOKUP_LIMIT,
  SPF_VERSION,
} from '@/constants/dns-helper'
import type {
  DnsHelperAnswer,
  DnsHelperFacts,
  DnsHelperHost,
  DnsHelperReading,
  DnsHelperTexts,
  SpfJoined,
} from '@/types/interfaces/site-tool-dns-record-helper'
import {
  dnsHelperDomain,
  dnsHelperDomainFits,
  dnsHelperName,
  dnsHelperNameFits,
  dnsHelperUnder,
  dnsHelperZoneOf,
} from '@/lib/dns-helper-name'
import {
  DNS_CNAME,
  DNS_MX,
  DNS_NAME_FORMS,
  DNS_NAMED_TYPES,
  DNS_ROOT_HOST,
  DNS_TXT,
  DNS_TXT_PIECE,
} from '@/constants/dns-names'
import type { DnsHelperNote, DnsHelperTroubles } from '@/types/types/site-tool-dns-record-helper'
import { dnsHelperKindOf, dnsHelperTarget, dnsHelperTxt } from '@/lib/dns-helper-value'
import { dnsPartOf, dnsPieces, dnsTypedAt, dnsValueLabel } from '@/lib/dns-names'
import type { DnsProvider } from '@/types/interfaces/docs-dns'
import { spfJoin, spfRecordsIn } from '@/lib/dns-helper-spf'
import { homepageCount } from '@/lib/homepage-pricing'

export const dnsHelperProviderOf = (id: string | null): DnsProvider | null =>
  DNS_HELPER_PROVIDERS.find((provider) => provider.id === id) ?? null

const once = (name: string, base: string): string => {
  let left = name
  while (base && dnsHelperUnder(left, `${base}.${base}`)) left = left.slice(0, -base.length - 1)
  return left
}

const domainIn = (host: string): string => {
  const [, key = ''] = host.split(`${DNS_HELPER_DKIM_LABEL}.`)
  const policy = host.startsWith(`${DNS_HELPER_DMARC_LABEL}.`)
    ? host.slice(DNS_HELPER_DMARC_LABEL.length + 1)
    : ''
  const domain = key || policy
  return domain.includes('.') ? once(domain, dnsHelperZoneOf(domain)) : ''
}

const hostOf = (shown: string, domain: string, zone: string): DnsHelperHost => {
  if (!shown || shown === DNS_ROOT_HOST) {
    return { shown, full: domain, way: DNS_HELPER_HOST_WAYS.ROOT }
  }
  const single = once(once(shown, domain), zone)
  if (single !== shown) return { shown, full: single, way: DNS_HELPER_HOST_WAYS.TWICE }
  if (dnsHelperUnder(shown, domain) || dnsHelperUnder(shown, zone)) {
    return { shown, full: shown, way: DNS_HELPER_HOST_WAYS.FULL }
  }
  const part = dnsPartOf(domain, zone)
  if (part && dnsHelperUnder(shown, part)) {
    return { shown, full: `${shown}.${zone}`, way: DNS_HELPER_HOST_WAYS.ZONE }
  }
  return { shown, full: `${shown}.${domain}`, way: DNS_HELPER_HOST_WAYS.DOMAIN }
}

const isBegun = (zone: string, domain: string): boolean => {
  if (!zone || dnsHelperUnder(domain, zone)) return false
  const labels = domain.split('.')
  return labels.some((_, index) => labels.slice(index).join('.').startsWith(zone))
}

const valueTrouble = (texts: DnsHelperTexts, text: string): DnsHelperTroubles => {
  const field = DNS_HELPER_FIELDS.VALUE
  if (texts.value.length > DNS_HELPER_TEXT_LIMIT) {
    return { [field]: DNS_HELPER_PROBLEMS.VALUE_SIZE }
  }
  if (!text || !DNS_NAMED_TYPES.includes(texts.type)) return {}
  if (DNS_HELPER_IP.test(text) || text.includes(':')) {
    return { [field]: DNS_HELPER_PROBLEMS.TARGET_ADDRESS }
  }
  return dnsHelperNameFits(text) ? {} : { [field]: DNS_HELPER_PROBLEMS.TARGET_SHAPE }
}

const zoneTrouble = (zone: string, domain: string, begun: boolean): DnsHelperTroubles => {
  const field = DNS_HELPER_FIELDS.ZONE
  if (!zone) return {}
  if (!dnsHelperDomainFits(zone)) return { [field]: DNS_HELPER_PROBLEMS.ZONE_SHAPE }
  const apart = domain.includes('.') && !begun && !dnsHelperUnder(domain, zone)
  return apart ? { [field]: DNS_HELPER_PROBLEMS.ZONE_APART } : {}
}

const heldTrouble = (text: string, records: string[][]): DnsHelperTroubles => {
  const field = DNS_HELPER_FIELDS.HELD
  if (text.length > DNS_HELPER_TEXT_LIMIT) return { [field]: DNS_HELPER_PROBLEMS.VALUE_SIZE }
  const begun = SPF_VERSION.startsWith(text.trim().toLowerCase())
  return begun || records.length > 0 ? {} : { [field]: DNS_HELPER_PROBLEMS.HELD_SHAPE }
}

const isPriority = (text: string): boolean =>
  DNS_HELPER_NUMBER.test(text) && Number(text) <= DNS_HELPER_PRIORITY_MOST

export const dnsHelperRead = (texts: DnsHelperTexts): DnsHelperReading => {
  const named = DNS_NAMED_TYPES.includes(texts.type)
  const mail = texts.type === DNS_MX
  const value = named ? dnsHelperTarget(texts.value, mail) : dnsHelperTxt(texts.value)
  const kind = named ? DNS_HELPER_KINDS.OTHER : dnsHelperKindOf(value.text)
  const shown = dnsHelperName(texts.host)
  const typedDomain = dnsHelperDomain(texts.domain)
  const typedZone = dnsHelperDomain(texts.zone)
  const domain = typedDomain || domainIn(shown)
  const begun = isBegun(typedZone, domain)
  const zone = typedZone && !begun ? typedZone : dnsHelperZoneOf(domain)
  const host = hostOf(shown, domain, zone)
  const priority = mail ? texts.priority.trim() || value.priority : ''
  const isSpf = kind === DNS_HELPER_KINDS.SPF
  const held = isSpf ? spfRecordsIn(texts.held) : []

  const placed = domain && dnsHelperDomainFits(domain) ? host.full : shown
  const hostFits = host.way === DNS_HELPER_HOST_WAYS.ROOT || dnsHelperNameFits(placed)
  const troubles: DnsHelperTroubles = {
    ...valueTrouble(texts, value.text),
    ...zoneTrouble(typedZone, domain, begun),
    ...(isSpf ? heldTrouble(texts.held, held) : {}),
  }
  if (!hostFits) troubles[DNS_HELPER_FIELDS.HOST] = DNS_HELPER_PROBLEMS.HOST_SHAPE
  if (typedDomain && !dnsHelperDomainFits(typedDomain)) {
    troubles[DNS_HELPER_FIELDS.DOMAIN] = DNS_HELPER_PROBLEMS.DOMAIN_SHAPE
  }
  if (priority && !isPriority(priority)) {
    troubles[DNS_HELPER_FIELDS.PRIORITY] = DNS_HELPER_PROBLEMS.PRIORITY_SHAPE
  }

  const below =
    texts.type === DNS_CNAME || kind === DNS_HELPER_KINDS.DKIM || kind === DNS_HELPER_KINDS.DMARC
  const gaps = [
    { field: DNS_HELPER_FIELDS.VALUE, open: !value.text || (named && !value.text.includes('.')) },
    { field: DNS_HELPER_FIELDS.PRIORITY, open: mail && !priority },
    { field: DNS_HELPER_FIELDS.HOST, open: below && !shown },
    { field: DNS_HELPER_FIELDS.DOMAIN, open: !domain.includes('.') },
    { field: DNS_HELPER_FIELDS.ZONE, open: begun },
  ]

  return {
    kind,
    record: {
      type: texts.type,
      host: host.full,
      value: value.text,
      priority: isPriority(priority) ? Number(priority) : null,
    },
    host,
    value,
    domain,
    zone,
    domainGuessed: !typedDomain && Boolean(domain),
    zoneGuessed: !typedZone && Boolean(zone),
    held,
    missing: gaps.find(({ open }) => open)?.field ?? null,
    troubles,
  }
}

const isElsewhere = ({ shown, way }: DnsHelperHost, zone: string): boolean => {
  if (way !== DNS_HELPER_HOST_WAYS.DOMAIN || !shown.includes('.')) return false
  const ending = shown.split('.').at(-1) ?? ''
  return ending === zone.split('.').at(-1) || DNS_HELPER_ENDINGS.includes(ending)
}

const nameNotes = (
  { host, zone }: DnsHelperReading,
  provider: DnsProvider,
  name: string,
): DnsHelperNote[] => {
  const ways = DNS_HELPER_HOST_WAYS
  const whole = host.way === ways.FULL || host.way === ways.TWICE
  const notes: DnsHelperNote[] = []
  if (!host.shown) notes.push(DNS_HELPER_NOTES.HOST_NONE)
  if (host.way === ways.TWICE) notes.push(DNS_HELPER_NOTES.ZONE_TWICE)
  if (isElsewhere(host, zone)) notes.push(DNS_HELPER_NOTES.OTHER_DOMAIN)
  if (!dnsPartOf(host.full, zone)) {
    if (host.shown && !name) notes.push(DNS_HELPER_NOTES.ROOT_EMPTY)
    if (name && (whole || name !== DNS_ROOT_HOST)) notes.push(DNS_HELPER_NOTES.ROOT_SIGN)
    return notes
  }
  if (provider.form === DNS_NAME_FORMS.FULL) {
    if (!whole) notes.push(DNS_HELPER_NOTES.FULL_WANTED)
    return notes
  }
  if (host.way === ways.FULL) notes.push(DNS_HELPER_NOTES.HOST_FULL)
  if (host.way === ways.ZONE) notes.push(DNS_HELPER_NOTES.HOST_ZONE)
  if (!whole && name !== host.shown) notes.push(DNS_HELPER_NOTES.SUBDOMAIN)
  return notes
}

const placeNotes = ({ kind, host, domain }: DnsHelperReading): DnsHelperNote[] => {
  const labels = host.full.split('.')
  if (kind === DNS_HELPER_KINDS.DKIM && !labels.includes(DNS_HELPER_DKIM_LABEL)) {
    return [DNS_HELPER_NOTES.DKIM_HOST]
  }
  const policy = labels[0] === DNS_HELPER_DMARC_LABEL
  return kind === DNS_HELPER_KINDS.DMARC && !policy && Boolean(domain)
    ? [DNS_HELPER_NOTES.DMARC_HOST]
    : []
}

const limitOf = (provider: DnsProvider, isSpf: boolean): number => {
  const { limit = Infinity, spfLimit } = DNS_HELPER_TRAITS[provider.id] ?? {}
  return isSpf ? (spfLimit ?? limit) : limit
}

const textNotes = (
  { kind, value }: DnsHelperReading,
  provider: DnsProvider,
  text: string,
): DnsHelperNote[] => {
  const over = text.length > limitOf(provider, kind === DNS_HELPER_KINDS.SPF)
  const long = text.length > DNS_TXT_PIECE
  const cut = long && provider.pieces
  const notes: DnsHelperNote[] = []
  if (over) notes.push(DNS_HELPER_NOTES.TOO_LONG)
  if (cut) notes.push(DNS_HELPER_NOTES.PIECES)
  if (long && !cut && !over) notes.push(DNS_HELPER_NOTES.WHOLE)
  if (provider.quotes && !cut) notes.push(DNS_HELPER_NOTES.QUOTES)
  if (!provider.quotes && !cut && value.quoted) notes.push(DNS_HELPER_NOTES.QUOTES_OFF)
  if (value.mended) notes.push(DNS_HELPER_NOTES.CLEANED)
  return notes
}

const targetNotes = (
  { record, value, host, zone }: DnsHelperReading,
  provider: DnsProvider,
): DnsHelperNote[] => {
  const notes: DnsHelperNote[] = []
  const cname = record.type === DNS_CNAME
  if (!cname && !provider.fields.priority) notes.push(DNS_HELPER_NOTES.PRIORITY_IN_VALUE)
  if (!cname && provider.fields.priority && value.priority) {
    notes.push(DNS_HELPER_NOTES.PRIORITY_OWN)
  }
  if (provider.dot) notes.push(DNS_HELPER_NOTES.DOT)
  if (!provider.dot && value.dotted) notes.push(DNS_HELPER_NOTES.DOT_OFF)
  if (cname && DNS_HELPER_TRAITS[provider.id]?.proxied) notes.push(DNS_HELPER_NOTES.PROXY)
  if (cname && host.full === zone) notes.push(DNS_HELPER_NOTES.CNAME_ROOT)
  return notes
}

const isSettled = (held: string[][], spf: SpfJoined): boolean =>
  held.length === 1 && spf.fresh === 0

const spfNotes = ({ held }: DnsHelperReading, spf: SpfJoined): DnsHelperNote[] => {
  const notes: DnsHelperNote[] = []
  if (held.length === 0) notes.push(DNS_HELPER_NOTES.SPF_LOOK)
  else if (held.length > 1) notes.push(DNS_HELPER_NOTES.SPF_TWO)
  else if (isSettled(held, spf)) notes.push(DNS_HELPER_NOTES.SPF_SAME)
  else notes.push(DNS_HELPER_NOTES.SPF_REPLACE)
  notes.push(
    spf.lookups > SPF_LOOKUP_LIMIT ? DNS_HELPER_NOTES.SPF_OVER : DNS_HELPER_NOTES.SPF_COUNT,
  )
  if (spf.unknown.length > 0) notes.push(DNS_HELPER_NOTES.SPF_UNKNOWN)
  if (spf.open) notes.push(DNS_HELPER_NOTES.SPF_OPEN)
  if (spf.moved.length > 0) notes.push(DNS_HELPER_NOTES.SPF_AFTER_ALL)
  if (spf.ptr) notes.push(DNS_HELPER_NOTES.SPF_PTR)
  if (!spf.ended) notes.push(DNS_HELPER_NOTES.SPF_NO_ALL)
  if (spf.replaced) notes.push(DNS_HELPER_NOTES.SPF_TIGHTER)
  else if (spf.dropped) notes.push(DNS_HELPER_NOTES.SPF_KEPT)
  if (spf.turned) notes.push(DNS_HELPER_NOTES.SPF_TURNED)
  if (spf.idle) notes.push(DNS_HELPER_NOTES.SPF_IDLE)
  return notes
}

const brief = (text: string): string =>
  text.length > DNS_HELPER_SHOWN ? `${text.slice(0, DNS_HELPER_SHOWN)}${DNS_HELPER_MORE}` : text

const spfValue = (reading: DnsHelperReading, spf: SpfJoined | null): string => {
  if (!spf) return reading.record.value
  const [held] = reading.held
  if (held && isSettled(reading.held, spf) && spf.moved.length === 0 && !spf.idle) {
    return [SPF_VERSION, ...held].join(' ')
  }
  const as = held || spf.moved.length > 0 || spf.idle
  return as ? spf.value : reading.record.value
}

export const dnsHelperAnswer = (
  reading: DnsHelperReading,
  provider: DnsProvider,
): DnsHelperAnswer => {
  const { host, zone, domain, held, record } = reading
  const added = reading.kind === DNS_HELPER_KINDS.SPF ? spfRecordsIn(record.value)[0] : undefined
  const spf = added ? spfJoin(held, added) : null
  const text = spfValue(reading, spf)
  const typed = dnsTypedAt(provider, { ...record, value: text }, zone, zone)
  const isText = record.type === DNS_TXT
  const found = [
    ...nameNotes(reading, provider, typed.name),
    ...placeNotes(reading),
    ...(isText ? textNotes(reading, provider, text) : targetNotes(reading, provider)),
    ...(spf ? spfNotes(reading, spf) : []),
  ]
  const facts: DnsHelperFacts = {
    provider: provider.name,
    label: provider.fields.name,
    valueLabel: dnsValueLabel(provider, record.type),
    priorityLabel: provider.fields.priority ?? '',
    zone,
    domain,
    host: host.shown || DNS_ROOT_HOST,
    name: typed.name,
    full: host.full,
    doubled: `${host.full}.${zone}`,
    target: isText ? '' : record.value,
    length: homepageCount(text.length),
    limit: homepageCount(limitOf(provider, Boolean(spf))),
    pieces: String(dnsPieces(text).length),
    records: String(held.length),
    lookups: String(spf?.lookups ?? 0),
    most: String(SPF_LOOKUP_LIMIT),
    kept: spf?.kept ?? '',
    dropped: brief(spf?.replaced || spf?.dropped || ''),
    moved: brief(spf?.moved[0] ?? ''),
    unknown: brief(spf?.unknown[0] ?? ''),
    turned: brief(spf?.turned ?? ''),
    included: brief(spf?.included ?? ''),
  }

  return {
    provider,
    type: record.type,
    full: host.full,
    typed,
    facts,
    notes: found.length
      ? DNS_HELPER_NOTE_ORDER.filter((note) => found.includes(note))
      : [DNS_HELPER_NOTES.READY],
    spf,
  }
}

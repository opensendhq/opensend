import {
  DNS_LAST_DOT,
  DNS_MX,
  DNS_NAME_FORMS,
  DNS_NAMED_TYPES,
  DNS_ROOT_EXAMPLE,
  DNS_ROOT_HOST,
  DNS_TXT,
  DNS_TXT_GAP,
  DNS_TXT_PIECE,
  DNS_TXT_PIECES,
} from '@/constants/dns-names'
import type { DnsProvider, DnsRecord, DnsTyped } from '@/types/interfaces/docs-dns'

const undotted = (name: string): string => name.trim().replace(DNS_LAST_DOT, '').toLowerCase()

export const dnsFullName = (host: string, domain: string): string => {
  const at = undotted(host)
  const under = undotted(domain)
  if (!at || at === DNS_ROOT_HOST || at === under) return under
  return at.endsWith(`.${under}`) ? at : `${at}.${under}`
}

export const dnsPartOf = (full: string, zone: string): string => {
  const name = undotted(full)
  const under = undotted(zone)
  if (name === under) return ''
  return name.endsWith(`.${under}`) ? name.slice(0, -under.length - 1) : name
}

export const dnsNameAt = (provider: DnsProvider, full: string, zone: string): string => {
  const part = dnsPartOf(full, zone)
  if (!part) return provider.root.replace(DNS_ROOT_EXAMPLE, undotted(zone))
  return provider.form === DNS_NAME_FORMS.FULL ? undotted(full) : part
}

export const dnsPieces = (value: string): string[] =>
  value.length > DNS_TXT_PIECE ? (value.match(DNS_TXT_PIECES) ?? []) : [value]

export const dnsValueAt = (provider: DnsProvider, record: DnsRecord): string => {
  if (record.type === DNS_TXT) {
    if (provider.pieces && record.value.length > DNS_TXT_PIECE) {
      return dnsPieces(record.value)
        .map((piece) => `"${piece}"`)
        .join(provider.gap ?? DNS_TXT_GAP)
    }
    return provider.quotes ? `"${record.value}"` : record.value
  }
  if (!DNS_NAMED_TYPES.includes(record.type)) return record.value
  const target = `${record.value.trim().replace(DNS_LAST_DOT, '')}${provider.dot ? '.' : ''}`
  return record.type === DNS_MX && !provider.fields.priority && record.priority !== null
    ? `${record.priority} ${target}`
    : target
}

export const dnsValueLabel = (provider: DnsProvider, type: string): string =>
  (type === DNS_MX && provider.fields.mail) || provider.fields.value

export const dnsTypedAt = (
  provider: DnsProvider,
  record: DnsRecord,
  domain: string,
  zone: string,
): DnsTyped => ({
  name: dnsNameAt(provider, dnsFullName(record.host, domain), zone),
  value: dnsValueAt(provider, record),
  priority:
    record.type === DNS_MX && provider.fields.priority && record.priority !== null
      ? String(record.priority)
      : null,
})

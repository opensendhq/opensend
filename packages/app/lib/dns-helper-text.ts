import {
  DNS_HELPER_EMPTY_FIELDS,
  DNS_HELPER_EMPTY_PROVIDER,
  DNS_HELPER_EMPTY_TROUBLE,
  DNS_HELPER_EMPTY_VALUE,
  DNS_HELPER_SOURCE_NAMES,
} from '@/constants/site-tool-dns-record-helper'
import type {
  DnsHelperAnswer,
  DnsHelperEmpty,
  DnsHelperReading,
  SpfJoined,
} from '@/types/interfaces/site-tool-dns-record-helper'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import { DNS_HELPER_DIGITS } from '@/constants/dns-helper'
import { m } from '@repo/messages/paraglide/messages'

const copied = (id: string, label: string, value: string): PropertyListItem => ({
  id,
  label,
  value,
  mono: true,
  copy: value,
})

export const dnsHelperFields = ({
  provider,
  type,
  typed,
  facts,
}: DnsHelperAnswer): PropertyListItem[] => {
  const { fields, ttl } = provider
  const items: PropertyListItem[] = [
    { id: 'type', label: fields.type, value: type },
    typed.name
      ? copied('name', fields.name, typed.name)
      : { id: 'name', label: fields.name, value: m['site.tools.dnsRecordHelper.leaveEmpty']() },
    copied('value', facts.valueLabel, typed.value),
  ]
  if (fields.priority && typed.priority !== null) {
    items.push(copied('priority', fields.priority, typed.priority))
  }
  if (fields.ttl && ttl) {
    const typedIn = DNS_HELPER_DIGITS.test(ttl)
    items.push(
      typedIn ? copied('ttl', fields.ttl, ttl) : { id: 'ttl', label: fields.ttl, value: ttl },
    )
  }
  return items
}

export const dnsHelperAfter = ({ type, full }: DnsHelperAnswer): PropertyListItem[] => [
  copied('full', m['site.tools.dnsRecordHelper.fullName'](), full),
  copied('check', m['site.tools.dnsRecordHelper.check'](), `nslookup -type=${type} ${full}`),
]

export const dnsHelperEmpty = ({ missing, troubles }: DnsHelperReading): DnsHelperEmpty => {
  if (Object.keys(troubles).length > 0) return DNS_HELPER_EMPTY_TROUBLE
  if (!missing) return DNS_HELPER_EMPTY_PROVIDER
  return DNS_HELPER_EMPTY_FIELDS[missing] ?? DNS_HELPER_EMPTY_VALUE
}

export const dnsHelperTermsRows = ({ terms }: SpfJoined): string[][] =>
  terms.map(({ text, source, costs }) => [
    text,
    DNS_HELPER_SOURCE_NAMES[source](),
    costs ? m['site.tools.dnsRecordHelper.costOne']() : m['site.tools.dnsRecordHelper.none'](),
  ])

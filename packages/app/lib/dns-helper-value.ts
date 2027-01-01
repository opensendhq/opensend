import {
  DNS_HELPER_BREAKS,
  DNS_HELPER_DKIM_START,
  DNS_HELPER_DMARC_START,
  DNS_HELPER_ESCAPE,
  DNS_HELPER_KEY_TAG,
  DNS_HELPER_KINDS,
  DNS_HELPER_MAIL_VALUE,
  DNS_HELPER_NAME_TEXT,
  DNS_HELPER_NUMBER,
  DNS_HELPER_ODD,
  DNS_HELPER_QUOTE,
  DNS_HELPER_QUOTE_GAP,
  DNS_HELPER_SPACES,
  DNS_HELPER_SPF_START,
  DNS_HELPER_TEXT_LIMIT,
} from '@/constants/dns-helper'
import { dnsHelperName, dnsHelperPlain, dnsHelperUnwrapped } from '@/lib/dns-helper-name'
import type { DnsHelperValue } from '@/types/interfaces/site-tool-dns-record-helper'
import type { DnsHelperKind } from '@/types/types/site-tool-dns-record-helper'
import { DNS_MX, DNS_TXT } from '@/constants/dns-names'

export const dnsHelperKindOf = (text: string): DnsHelperKind => {
  if (DNS_HELPER_SPF_START.test(text)) return DNS_HELPER_KINDS.SPF
  if (DNS_HELPER_DMARC_START.test(text)) return DNS_HELPER_KINDS.DMARC
  if (DNS_HELPER_DKIM_START.test(text)) return DNS_HELPER_KINDS.DKIM
  return DNS_HELPER_KINDS.OTHER
}

export const dnsHelperUnescaped = (text: string): string => text.replace(DNS_HELPER_ESCAPE, '$1')

export const dnsHelperQuoted = (text: string): string => {
  let inside = false
  let escaped = false
  let out = ''
  for (const char of text) {
    if (escaped) {
      if (inside) out += char
      escaped = false
    } else if (char === '\\') escaped = true
    else if (char === '"') inside = !inside
    else if (inside) out += char
  }
  return out
}

const withoutParentheses = (text: string): string => {
  if (!text.startsWith('(')) return text
  const end = text.lastIndexOf(')')
  return (end > 0 ? text.slice(1, end) : text.slice(1)).trim()
}

const wholeKey = (text: string): string =>
  text
    .split(';')
    .map((tag) => {
      if (!DNS_HELPER_KEY_TAG.test(tag)) return tag
      const lead = tag.length - tag.trimStart().length
      return `${tag.slice(0, lead)}${tag.split(DNS_HELPER_SPACES).join('')}`
    })
    .join(';')

const flattened = (lines: string[], kind: DnsHelperKind): string => {
  if (kind === DNS_HELPER_KINDS.DKIM) return wholeKey(lines.join(''))
  const line = lines.join(' ')
  return kind === DNS_HELPER_KINDS.SPF ? line.split(DNS_HELPER_SPACES).join(' ') : line
}

export const dnsHelperTxt = (raw: string): DnsHelperValue => {
  const seen = raw.slice(0, DNS_HELPER_TEXT_LIMIT)
  const text = withoutParentheses(dnsHelperPlain(seen).trim())
  const opened = text.startsWith('"')
  const joined = (opened ? dnsHelperQuoted(text) : dnsHelperUnescaped(text)).trim()
  const kind = dnsHelperKindOf(joined)
  const email = kind !== DNS_HELPER_KINDS.OTHER
  const bare = email
    ? joined.replace(DNS_HELPER_QUOTE_GAP, '').replace(DNS_HELPER_QUOTE, '')
    : joined
  const lines = bare
    .split(DNS_HELPER_BREAKS)
    .map((line) => line.trim())
    .filter(Boolean)
  const flat = flattened(lines, kind)

  return {
    text: flat,
    priority: '',
    quoted: opened || bare !== joined,
    dotted: false,
    mended: lines.length > 1 || flat !== bare || seen.includes('\\') || DNS_HELPER_ODD.test(seen),
  }
}

export const dnsHelperTarget = (raw: string, mail: boolean): DnsHelperValue => {
  const text = dnsHelperUnwrapped(raw)
  const [first = '', ...rest] = text.split(DNS_HELPER_SPACES)
  const numbered = mail && rest.length > 0 && DNS_HELPER_NUMBER.test(first)
  const target = numbered ? rest.join(' ') : text

  return {
    text: dnsHelperName(target),
    priority: numbered ? first : '',
    quoted: false,
    dotted: target.endsWith('.'),
    mended: false,
  }
}

export const dnsHelperTypeFor = (value: string, current: string): string => {
  const head = value.slice(0, DNS_HELPER_NAME_TEXT)
  if (dnsHelperKindOf(dnsHelperTxt(head).text) !== DNS_HELPER_KINDS.OTHER) return DNS_TXT
  return current === DNS_TXT && DNS_HELPER_MAIL_VALUE.test(head.trim()) ? DNS_MX : current
}

import {
  DNS_HELPER_COUNTRY_LENGTH,
  DNS_HELPER_CURLY_QUOTES,
  DNS_HELPER_DIGITS,
  DNS_HELPER_HIDDEN,
  DNS_HELPER_LABEL,
  DNS_HELPER_NAME_LENGTH,
  DNS_HELPER_NAME_TEXT,
  DNS_HELPER_NAME_WRAP,
  DNS_HELPER_SCHEME,
  DNS_HELPER_SECOND_LEVELS,
  DNS_HELPER_WIDE_SPACE,
} from '@/constants/dns-helper'
import { DNS_LAST_DOT, DNS_ROOT_HOST } from '@/constants/dns-names'

export const dnsHelperPlain = (text: string): string =>
  text
    .replace(DNS_HELPER_HIDDEN, '')
    .replace(DNS_HELPER_WIDE_SPACE, ' ')
    .replace(DNS_HELPER_CURLY_QUOTES, '"')

export const dnsHelperUnwrapped = (text: string): string =>
  dnsHelperPlain(text.slice(0, DNS_HELPER_NAME_TEXT)).replace(DNS_HELPER_NAME_WRAP, '')

export const dnsHelperName = (text: string): string => {
  const [bare = ''] = dnsHelperUnwrapped(text)
    .toLowerCase()
    .replace(DNS_HELPER_SCHEME, '')
    .split('/')
  return bare.replace(DNS_LAST_DOT, '')
}

export const dnsHelperDomain = (text: string): string =>
  dnsHelperName(text).split(DNS_ROOT_HOST).at(-1) ?? ''

export const dnsHelperNameFits = (name: string): boolean =>
  name.length <= DNS_HELPER_NAME_LENGTH &&
  name.split('.').every((label) => DNS_HELPER_LABEL.test(label))

export const dnsHelperDomainFits = (name: string): boolean =>
  dnsHelperNameFits(name) && !DNS_HELPER_DIGITS.test(name.split('.').at(-1) ?? '')

export const dnsHelperUnder = (name: string, base: string): boolean =>
  name === base || name.endsWith(`.${base}`)

export const dnsHelperZoneOf = (domain: string): string => {
  const labels = domain.split('.')
  const country = labels.at(-1)?.length === DNS_HELPER_COUNTRY_LENGTH
  const shared = country && DNS_HELPER_SECOND_LEVELS.includes(labels.at(-2) ?? '')
  return labels.slice(shared ? -3 : -2).join('.')
}

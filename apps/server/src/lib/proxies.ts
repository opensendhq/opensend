import { BlockList, isIP } from 'node:net'
import {
  SERVER_CIDR_SEPARATOR,
  SERVER_FORWARDED_WITH_PORT,
  SERVER_IP_FAMILIES,
  SERVER_IPV4_MAPPED,
  SERVER_LIST_SEPARATOR,
  SERVER_LOOPBACK_ADDRESSES,
  SERVER_PREFIX_DIGITS,
  SERVER_PREFIX_MAX,
} from '#server/constants/server'

const plainAddress = (address: string): string => {
  const lower = address.trim().toLowerCase()
  return lower.startsWith(SERVER_IPV4_MAPPED) && isIP(lower.slice(SERVER_IPV4_MAPPED.length)) === 4
    ? lower.slice(SERVER_IPV4_MAPPED.length)
    : lower
}

export const forwardedAddress = (entry: string): string | null => {
  const text = entry.trim()
  const ported = SERVER_FORWARDED_WITH_PORT.exec(text)
  const address = plainAddress(ported?.[1] ?? ported?.[2] ?? text)
  return isIP(address) ? address : null
}

const rangeOf = (entry: string): [string, number | null] | null => {
  const [address = '', prefix, ...rest] = entry.trim().split(SERVER_CIDR_SEPARATOR)
  const family = isIP(address)
  if (!family || rest.length > 0) return null
  if (prefix === undefined) return [address, null]
  const bits = Number(prefix)
  const most = SERVER_PREFIX_MAX[family] ?? 0
  return SERVER_PREFIX_DIGITS.test(prefix) && bits <= most ? [address, bits] : null
}

export const proxyEntries = (value: string): string[] =>
  value
    .split(SERVER_LIST_SEPARATOR)
    .map((entry) => entry.trim())
    .filter((entry) => entry !== '')

export const unreadProxies = (entries: string[]): string[] =>
  entries.filter((entry) => rangeOf(entry) === null)

export const trustedProxiesOf = (entries: string[]): BlockList => {
  const list = new BlockList()
  for (const entry of entries) {
    const range = rangeOf(entry)
    if (!range) continue
    const [address, bits] = range
    const family = SERVER_IP_FAMILIES[isIP(address)]
    if (!family) continue
    if (bits === null) list.addAddress(address, family)
    else list.addSubnet(address, bits, family)
  }
  return list
}

export const isTrustedPeer = (peer: string, trusted: BlockList | null): boolean => {
  const address = plainAddress(peer)
  if (SERVER_LOOPBACK_ADDRESSES.includes(peer) || SERVER_LOOPBACK_ADDRESSES.includes(address)) {
    return true
  }
  const family = SERVER_IP_FAMILIES[isIP(address)]
  return Boolean(trusted && family && trusted.check(address, family))
}

import {
  CLIENT_IPV4_OCTET,
  CLIENT_IPV4_OCTETS,
  CLIENT_IPV4_OCTET_SPAN,
  CLIENT_IPV4_SEPARATOR,
  CLIENT_IPV6_GAP,
  CLIENT_IPV6_GROUP,
  CLIENT_IPV6_GROUPS,
  CLIENT_IPV6_GROUP_SPAN,
  CLIENT_IPV6_HALVES,
  CLIENT_IPV6_HEX,
  CLIENT_IPV6_MAPPED_PREFIX,
  CLIENT_IPV6_NETWORK_GROUPS,
  CLIENT_IPV6_NETWORK_SUFFIX,
  CLIENT_IPV6_SEPARATOR,
  CLIENT_NETWORK_UNKNOWN,
} from '#api/constants/client-network'
import { DASHBOARD_CLIENT_ADDRESS_HEADER } from '#api/constants/dashboard'

const octetsOf = (text: string): number[] | null => {
  const parts = text.split(CLIENT_IPV4_SEPARATOR)
  if (parts.length !== CLIENT_IPV4_OCTETS) return null
  if (!parts.every((part) => CLIENT_IPV4_OCTET.test(part))) return null
  const octets = parts.map(Number)
  return octets.every((octet) => octet < CLIENT_IPV4_OCTET_SPAN) ? octets : null
}

const groupsOfOctets = (octets: number[]): string => {
  const value = octets.reduce((sum, octet) => sum * CLIENT_IPV4_OCTET_SPAN + octet, 0)
  return [Math.floor(value / CLIENT_IPV6_GROUP_SPAN), value % CLIENT_IPV6_GROUP_SPAN]
    .map((group) => group.toString(CLIENT_IPV6_HEX))
    .join(CLIENT_IPV6_SEPARATOR)
}

const octetsOfGroups = (groups: number[]): string =>
  groups
    .flatMap((group) => [Math.floor(group / CLIENT_IPV4_OCTET_SPAN), group % CLIENT_IPV4_OCTET_SPAN])
    .join(CLIENT_IPV4_SEPARATOR)

const withoutDottedTail = (address: string): string | null => {
  const cut = address.lastIndexOf(CLIENT_IPV6_SEPARATOR) + 1
  const tail = address.slice(cut)
  if (!tail.includes(CLIENT_IPV4_SEPARATOR)) return address
  const octets = octetsOf(tail)
  return octets ? `${address.slice(0, cut)}${groupsOfOctets(octets)}` : null
}

const piecesOf = (half: string | undefined): string[] =>
  half ? half.split(CLIENT_IPV6_SEPARATOR) : []

const groupsOf = (address: string): number[] | null => {
  const text = withoutDottedTail(address)
  if (text === null) return null
  const halves = text.split(CLIENT_IPV6_GAP)
  if (halves.length > CLIENT_IPV6_HALVES) return null
  const front = piecesOf(halves[0])
  const back = piecesOf(halves[1])
  const pieces = [...front, ...back]
  if (!pieces.every((piece) => CLIENT_IPV6_GROUP.test(piece))) return null
  const missing = CLIENT_IPV6_GROUPS - pieces.length
  const gapped = halves.length === CLIENT_IPV6_HALVES
  if (gapped ? missing < 1 : missing !== 0) return null
  const values = pieces.map((piece) => Number.parseInt(piece, CLIENT_IPV6_HEX))
  return [
    ...values.slice(0, front.length),
    ...Array.from({ length: missing }, () => 0),
    ...values.slice(front.length),
  ]
}

export const clientNetworkOf = (request: Request | undefined): string => {
  const address = request?.headers.get(DASHBOARD_CLIENT_ADDRESS_HEADER)?.toLowerCase() ?? ''
  if (!address.includes(CLIENT_IPV6_SEPARATOR)) {
    return octetsOf(address)?.join(CLIENT_IPV4_SEPARATOR) ?? CLIENT_NETWORK_UNKNOWN
  }
  const groups = groupsOf(address)
  if (!groups) return CLIENT_NETWORK_UNKNOWN
  const mapped = CLIENT_IPV6_MAPPED_PREFIX.every((group, index) => groups[index] === group)
  if (mapped) return octetsOfGroups(groups.slice(CLIENT_IPV6_MAPPED_PREFIX.length))
  const network = groups
    .slice(0, CLIENT_IPV6_NETWORK_GROUPS)
    .map((group) => group.toString(CLIENT_IPV6_HEX))
    .join(CLIENT_IPV6_SEPARATOR)
  return `${network}${CLIENT_IPV6_NETWORK_SUFFIX}`
}

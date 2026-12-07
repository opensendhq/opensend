import {
  ADMIN_IPV4_OCTET,
  ADMIN_IPV4_OCTET_SPAN,
  ADMIN_IPV4_OCTETS,
  ADMIN_IPV4_SEPARATOR,
  ADMIN_IPV6_GAP,
  ADMIN_IPV6_GROUP,
  ADMIN_IPV6_GROUP_SPAN,
  ADMIN_IPV6_GROUPS,
  ADMIN_IPV6_HALVES,
  ADMIN_IPV6_HEX,
  ADMIN_IPV6_MAPPED_PREFIX,
  ADMIN_IPV6_NETWORK_GROUPS,
  ADMIN_IPV6_NETWORK_SUFFIX,
  ADMIN_IPV6_SEPARATOR,
  ADMIN_NETWORK_UNKNOWN,
} from '#api/constants/admin'
import { DASHBOARD_CLIENT_ADDRESS_HEADER } from '#api/constants/dashboard'

const octetsOf = (text: string): number[] | null => {
  const parts = text.split(ADMIN_IPV4_SEPARATOR)
  if (parts.length !== ADMIN_IPV4_OCTETS) return null
  if (!parts.every((part) => ADMIN_IPV4_OCTET.test(part))) return null
  const octets = parts.map(Number)
  return octets.every((octet) => octet < ADMIN_IPV4_OCTET_SPAN) ? octets : null
}

const groupsOfOctets = (octets: number[]): string => {
  const value = octets.reduce((sum, octet) => sum * ADMIN_IPV4_OCTET_SPAN + octet, 0)
  return [Math.floor(value / ADMIN_IPV6_GROUP_SPAN), value % ADMIN_IPV6_GROUP_SPAN]
    .map((group) => group.toString(ADMIN_IPV6_HEX))
    .join(ADMIN_IPV6_SEPARATOR)
}

const octetsOfGroups = (groups: number[]): string =>
  groups
    .flatMap((group) => [Math.floor(group / ADMIN_IPV4_OCTET_SPAN), group % ADMIN_IPV4_OCTET_SPAN])
    .join(ADMIN_IPV4_SEPARATOR)

const withoutDottedTail = (address: string): string | null => {
  const cut = address.lastIndexOf(ADMIN_IPV6_SEPARATOR) + 1
  const tail = address.slice(cut)
  if (!tail.includes(ADMIN_IPV4_SEPARATOR)) return address
  const octets = octetsOf(tail)
  return octets ? `${address.slice(0, cut)}${groupsOfOctets(octets)}` : null
}

const piecesOf = (half: string | undefined): string[] =>
  half ? half.split(ADMIN_IPV6_SEPARATOR) : []

const groupsOf = (address: string): number[] | null => {
  const text = withoutDottedTail(address)
  if (text === null) return null
  const halves = text.split(ADMIN_IPV6_GAP)
  if (halves.length > ADMIN_IPV6_HALVES) return null
  const front = piecesOf(halves[0])
  const back = piecesOf(halves[1])
  const pieces = [...front, ...back]
  if (!pieces.every((piece) => ADMIN_IPV6_GROUP.test(piece))) return null
  const missing = ADMIN_IPV6_GROUPS - pieces.length
  const gapped = halves.length === ADMIN_IPV6_HALVES
  if (gapped ? missing < 1 : missing !== 0) return null
  const values = pieces.map((piece) => Number.parseInt(piece, ADMIN_IPV6_HEX))
  return [
    ...values.slice(0, front.length),
    ...Array.from({ length: missing }, () => 0),
    ...values.slice(front.length),
  ]
}

export const adminNetworkOf = (request: Request | undefined): string => {
  const address = request?.headers.get(DASHBOARD_CLIENT_ADDRESS_HEADER)?.toLowerCase() ?? ''
  if (!address.includes(ADMIN_IPV6_SEPARATOR)) {
    return octetsOf(address)?.join(ADMIN_IPV4_SEPARATOR) ?? ADMIN_NETWORK_UNKNOWN
  }
  const groups = groupsOf(address)
  if (!groups) return ADMIN_NETWORK_UNKNOWN
  const mapped = ADMIN_IPV6_MAPPED_PREFIX.every((group, index) => groups[index] === group)
  if (mapped) return octetsOfGroups(groups.slice(ADMIN_IPV6_MAPPED_PREFIX.length))
  const network = groups
    .slice(0, ADMIN_IPV6_NETWORK_GROUPS)
    .map((group) => group.toString(ADMIN_IPV6_HEX))
    .join(ADMIN_IPV6_SEPARATOR)
  return `${network}${ADMIN_IPV6_NETWORK_SUFFIX}`
}

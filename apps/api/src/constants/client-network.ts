export const CLIENT_NETWORK_UNKNOWN: string = 'unknown'

export const CLIENT_IPV4_SEPARATOR: string = '.'

export const CLIENT_IPV4_OCTETS: number = 4

export const CLIENT_IPV4_OCTET: RegExp = /^\d{1,3}$/

export const CLIENT_IPV4_OCTET_SPAN: number = 256

export const CLIENT_IPV6_SEPARATOR: string = ':'

export const CLIENT_IPV6_GAP: string = '::'

export const CLIENT_IPV6_HALVES: number = 2

export const CLIENT_IPV6_GROUPS: number = 8

export const CLIENT_IPV6_GROUP: RegExp = /^[0-9a-f]{1,4}$/

export const CLIENT_IPV6_GROUP_SPAN: number = 65536

export const CLIENT_IPV6_HEX: number = 16

export const CLIENT_IPV6_MAPPED_PREFIX: number[] = [0, 0, 0, 0, 0, 0xffff]

export const CLIENT_IPV6_NETWORK_GROUPS: number = 4

export const CLIENT_IPV6_NETWORK_SUFFIX: string = '::/64'

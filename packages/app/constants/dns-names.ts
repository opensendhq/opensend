import type { DnsNameForms } from '@/types/interfaces/docs-dns'

export const DNS_NAME_FORMS: DnsNameForms = {
  PART: 'part',
  FULL: 'full',
}

export const DNS_ROOT_HOST: string = '@'

export const DNS_ROOT_EXAMPLE: string = 'example.com'

export const DNS_TXT: string = 'TXT'

export const DNS_MX: string = 'MX'

export const DNS_CNAME: string = 'CNAME'

export const DNS_TXT_PIECE: number = 255

export const DNS_TXT_PIECES: RegExp = /[\s\S]{1,255}/g

export const DNS_TXT_GAP: string = ' '

export const DNS_LAST_DOT: RegExp = /\.$/

export const DNS_NAMED_TYPES: string[] = [DNS_MX, DNS_CNAME]

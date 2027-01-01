import type { DocsListedHead } from '@/types/interfaces/docs'
import type { DocsBlock } from '@/types/types/docs'
import type { DnsNameForm } from '@/types/types/docs-dns'

export interface DnsNameForms {
  PART: 'part'
  FULL: 'full'
}

export interface DnsProviderFields {
  type: string
  name: string
  value: string
  mail?: string
  priority: string | null
  ttl: string | null
}

export interface DnsProvider {
  id: string
  name: string
  mark?: string
  nameservers: string[]
  nameserver: string
  fields: DnsProviderFields
  form: DnsNameForm
  root: string
  dot: boolean
  quotes: boolean
  pieces: boolean
  gap?: string
  ttl: string
  source: string
}

export interface DnsRecord {
  type: string
  host: string
  value: string
  priority: number | null
}

export interface DnsTyped {
  name: string
  value: string
  priority: string | null
}

export interface DocsDnsRecord extends DnsRecord {
  label: string
}

export interface DocsDnsHead extends DocsListedHead {}

export interface DocsDnsTrouble {
  sign: string
  fix: string
}

export interface DocsDnsParts {
  open: string[]
  opened?: DocsBlock[]
  typing: string[]
  quirks: DocsBlock[]
  trouble: DocsDnsTrouble[]
  sources: string[]
  links: Record<string, string>
}

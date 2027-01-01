import { DNS_PROVIDERS_CLOUDS } from '@/constants/dns-providers-clouds'
import { DNS_PROVIDERS_REGISTRARS } from '@/constants/dns-providers-registrars'
import type { DnsProvider } from '@/types/interfaces/docs-dns'

export const DNS_PROVIDERS: DnsProvider[] = [...DNS_PROVIDERS_REGISTRARS, ...DNS_PROVIDERS_CLOUDS]

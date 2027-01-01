import { DOCS_PAGE_DNS_GOOGLE_CLOUD } from '@/constants/docs-dns-google-cloud'
import { DOCS_PAGE_DNS_DIGITALOCEAN } from '@/constants/docs-dns-digitalocean'
import { DOCS_PAGE_DNS_CLOUDFLARE } from '@/constants/docs-dns-cloudflare'
import { DOCS_PAGE_DNS_ROUTE_53 } from '@/constants/docs-dns-route-53'
import { DOCS_PAGE_DNS_DNSIMPLE } from '@/constants/docs-dns-dnsimple'
import { DOCS_PAGE_DNS_NETLIFY } from '@/constants/docs-dns-netlify'
import { DOCS_PAGE_DNS_HETZNER } from '@/constants/docs-dns-hetzner'
import { DOCS_PAGE_DNS_VERCEL } from '@/constants/docs-dns-vercel'
import { DOCS_PAGE_DNS_AZURE } from '@/constants/docs-dns-azure'
import type { DocsPage } from '@/types/interfaces/docs'

export const DOCS_DNS_PAGES_CLOUDS: DocsPage[] = [
  DOCS_PAGE_DNS_CLOUDFLARE,
  DOCS_PAGE_DNS_ROUTE_53,
  DOCS_PAGE_DNS_GOOGLE_CLOUD,
  DOCS_PAGE_DNS_AZURE,
  DOCS_PAGE_DNS_VERCEL,
  DOCS_PAGE_DNS_NETLIFY,
  DOCS_PAGE_DNS_DIGITALOCEAN,
  DOCS_PAGE_DNS_HETZNER,
  DOCS_PAGE_DNS_DNSIMPLE,
]

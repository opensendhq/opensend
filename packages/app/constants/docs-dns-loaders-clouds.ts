import { DOCS_DNS_HEADS_CLOUDS } from '@/constants/docs-dns-heads-clouds'
import type { DocsPageLoader } from '@/types/types/docs'

export const DOCS_DNS_LOADERS_CLOUDS: Record<string, DocsPageLoader> = {
  [DOCS_DNS_HEADS_CLOUDS.cloudflare.slug]: () =>
    import('@/constants/docs-dns-cloudflare').then((file) => file.DOCS_PAGE_DNS_CLOUDFLARE),
  [DOCS_DNS_HEADS_CLOUDS['route-53'].slug]: () =>
    import('@/constants/docs-dns-route-53').then((file) => file.DOCS_PAGE_DNS_ROUTE_53),
  [DOCS_DNS_HEADS_CLOUDS['google-cloud'].slug]: () =>
    import('@/constants/docs-dns-google-cloud').then((file) => file.DOCS_PAGE_DNS_GOOGLE_CLOUD),
  [DOCS_DNS_HEADS_CLOUDS.azure.slug]: () =>
    import('@/constants/docs-dns-azure').then((file) => file.DOCS_PAGE_DNS_AZURE),
  [DOCS_DNS_HEADS_CLOUDS.vercel.slug]: () =>
    import('@/constants/docs-dns-vercel').then((file) => file.DOCS_PAGE_DNS_VERCEL),
  [DOCS_DNS_HEADS_CLOUDS.netlify.slug]: () =>
    import('@/constants/docs-dns-netlify').then((file) => file.DOCS_PAGE_DNS_NETLIFY),
  [DOCS_DNS_HEADS_CLOUDS.digitalocean.slug]: () =>
    import('@/constants/docs-dns-digitalocean').then((file) => file.DOCS_PAGE_DNS_DIGITALOCEAN),
  [DOCS_DNS_HEADS_CLOUDS.hetzner.slug]: () =>
    import('@/constants/docs-dns-hetzner').then((file) => file.DOCS_PAGE_DNS_HETZNER),
  [DOCS_DNS_HEADS_CLOUDS.dnsimple.slug]: () =>
    import('@/constants/docs-dns-dnsimple').then((file) => file.DOCS_PAGE_DNS_DNSIMPLE),
}

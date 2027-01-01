import { DOCS_DNS_HEADS_REGISTRARS } from '@/constants/docs-dns-heads-registrars'
import type { DocsPageLoader } from '@/types/types/docs'

export const DOCS_DNS_LOADERS_REGISTRARS: Record<string, DocsPageLoader> = {
  [DOCS_DNS_HEADS_REGISTRARS.godaddy.slug]: () =>
    import('@/constants/docs-dns-godaddy').then((file) => file.DOCS_PAGE_DNS_GODADDY),
  [DOCS_DNS_HEADS_REGISTRARS.namecheap.slug]: () =>
    import('@/constants/docs-dns-namecheap').then((file) => file.DOCS_PAGE_DNS_NAMECHEAP),
  [DOCS_DNS_HEADS_REGISTRARS.squarespace.slug]: () =>
    import('@/constants/docs-dns-squarespace').then((file) => file.DOCS_PAGE_DNS_SQUARESPACE),
  [DOCS_DNS_HEADS_REGISTRARS.porkbun.slug]: () =>
    import('@/constants/docs-dns-porkbun').then((file) => file.DOCS_PAGE_DNS_PORKBUN),
  [DOCS_DNS_HEADS_REGISTRARS.hostinger.slug]: () =>
    import('@/constants/docs-dns-hostinger').then((file) => file.DOCS_PAGE_DNS_HOSTINGER),
  [DOCS_DNS_HEADS_REGISTRARS.ionos.slug]: () =>
    import('@/constants/docs-dns-ionos').then((file) => file.DOCS_PAGE_DNS_IONOS),
  [DOCS_DNS_HEADS_REGISTRARS.ovhcloud.slug]: () =>
    import('@/constants/docs-dns-ovhcloud').then((file) => file.DOCS_PAGE_DNS_OVHCLOUD),
  [DOCS_DNS_HEADS_REGISTRARS.gandi.slug]: () =>
    import('@/constants/docs-dns-gandi').then((file) => file.DOCS_PAGE_DNS_GANDI),
  [DOCS_DNS_HEADS_REGISTRARS.bluehost.slug]: () =>
    import('@/constants/docs-dns-bluehost').then((file) => file.DOCS_PAGE_DNS_BLUEHOST),
  [DOCS_DNS_HEADS_REGISTRARS['name-com'].slug]: () =>
    import('@/constants/docs-dns-name-com').then((file) => file.DOCS_PAGE_DNS_NAME_COM),
  [DOCS_DNS_HEADS_REGISTRARS.wix.slug]: () =>
    import('@/constants/docs-dns-wix').then((file) => file.DOCS_PAGE_DNS_WIX),
  [DOCS_DNS_HEADS_REGISTRARS.spaceship.slug]: () =>
    import('@/constants/docs-dns-spaceship').then((file) => file.DOCS_PAGE_DNS_SPACESHIP),
  [DOCS_DNS_HEADS_REGISTRARS.cpanel.slug]: () =>
    import('@/constants/docs-dns-cpanel').then((file) => file.DOCS_PAGE_DNS_CPANEL),
}

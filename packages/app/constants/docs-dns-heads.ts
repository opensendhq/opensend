import { DOCS_DNS_HEADS_CLOUDS } from '@/constants/docs-dns-heads-clouds'
import { DOCS_DNS_HEADS_REGISTRARS } from '@/constants/docs-dns-heads-registrars'
import { DOCS_VIEWS } from '@/constants/docs-views'
import type { DocsDnsHead } from '@/types/interfaces/docs-dns'
import type { DocsHeadGroup } from '@/types/interfaces/docs'
import { m } from '@repo/messages/paraglide/messages'

export const DOCS_DNS_HEADS: Record<string, DocsDnsHead> = {
  ...DOCS_DNS_HEADS_REGISTRARS,
  ...DOCS_DNS_HEADS_CLOUDS,
}

export const DOCS_DNS_GROUPS: DocsHeadGroup[] = [
  {
    id: DOCS_VIEWS.DNS_REGISTRARS,
    label: () => m['docs.nav.registrars'](),
    heads: Object.values(DOCS_DNS_HEADS_REGISTRARS),
  },
  {
    id: DOCS_VIEWS.DNS_CLOUDS,
    label: () => m['docs.nav.dnsClouds'](),
    heads: Object.values(DOCS_DNS_HEADS_CLOUDS),
  },
]

export const DOCS_DNS_GUIDES: DocsDnsHead[] = Object.values(DOCS_DNS_HEADS)

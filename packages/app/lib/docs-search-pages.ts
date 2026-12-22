import {
  DOCS_SEARCH_KINDS,
  DOCS_SEARCH_LIMIT,
  DOCS_SNIPPET_BEFORE,
  DOCS_SNIPPET_ELLIPSIS,
  DOCS_SNIPPET_LENGTH,
  DOCS_TABS,
} from '@/constants/docs'
import { DOCS_NAV_PAGES, docsPagePath } from '@/constants/docs-nav'
import { docsPlaceOf } from '@/lib/docs'
import { docsPlain } from '@/lib/docs-plain'
import type { DocsPageHead, DocsSearchEntry, DocsSearchSection } from '@/types/interfaces/docs'
import { textMatchRanges } from '@repo/api/text-match'
import { m } from '@repo/messages/paraglide/messages'
import { rankSections } from '@repo/ui/lib/search-list'

export const docsHeadEntry = (page: DocsPageHead): DocsSearchEntry => {
  const to = docsPagePath(page.slug)
  const place = docsPlaceOf(to)
  return {
    id: `page:${page.slug}`,
    kind: DOCS_SEARCH_KINDS.PAGE,
    to,
    title: page.title,
    context:
      place.tab.id === DOCS_TABS.DOCUMENTATION
        ? (place.parent?.label ?? place.group?.label() ?? place.tab.label())
        : place.tab.label(),
    keywords: page.label ? [page.label] : [],
    body: docsPlain(page.lede),
  }
}

export const docsSearchStarters = (): DocsSearchSection[] => [
  {
    key: 'pages',
    heading: m['docs.search.pages'](),
    items: DOCS_NAV_PAGES.map(docsHeadEntry),
  },
]

export const docsSearchHaystacks = (entry: DocsSearchEntry): string[] => [
  entry.title,
  ...entry.keywords,
  entry.context,
  entry.body,
]

export const docsPageResults = (query: string): DocsSearchSection[] =>
  rankSections(docsSearchStarters(), query, docsSearchHaystacks).map((section) => ({
    key: section.key,
    heading: section.heading ?? '',
    items: section.items.slice(0, DOCS_SEARCH_LIMIT),
  }))

export const docsSnippet = (body: string, terms: string[]): string => {
  const [first] = textMatchRanges(body, terms)
  if (!first) return ''
  const from = Math.max(0, first[0] - DOCS_SNIPPET_BEFORE)
  const start = from === 0 ? 0 : body.indexOf(' ', from) + 1
  const slice = body.slice(start, start + DOCS_SNIPPET_LENGTH)
  return `${start > 0 ? DOCS_SNIPPET_ELLIPSIS : ''}${slice}${
    start + DOCS_SNIPPET_LENGTH < body.length ? DOCS_SNIPPET_ELLIPSIS : ''
  }`
}

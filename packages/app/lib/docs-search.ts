import {
  DOCS_BLOCK_KINDS,
  DOCS_SEARCH_KINDS,
  DOCS_SEARCH_LIMIT,
  DOCS_SNIPPET_BEFORE,
  DOCS_SNIPPET_ELLIPSIS,
  DOCS_SNIPPET_LENGTH,
  DOCS_SPACE_RUNS,
  DOCS_TABS,
  DOCS_TEXT_TAGS,
  DOCS_TEXT_TICKS,
  DOCS_VIEWS,
} from '@/constants/docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_METHODS } from '@/constants/docs-methods.generated'
import {
  DOCS_PAGES,
  docsMethodPath,
  docsPagePath,
  docsResourcePath,
} from '@/constants/docs-nav'
import { DOCS_PAGE_WEBHOOKS } from '@/constants/docs-pages-guides'
import { DOCS_PAGE_ERRORS } from '@/constants/docs-pages-reference'
import { DOCS_PAGE_AUTHENTICATION } from '@/constants/docs-pages-start'
import { docsHashOf, docsPlaceOf } from '@/lib/docs'
import type { DocsPage, DocsSearchEntry, DocsSearchSection } from '@/types/interfaces/docs'
import type { DocsBlock, DocsView } from '@/types/types/docs'
import { textMatchRanges } from '@repo/api/text-match'
import { m } from '@repo/messages/paraglide/messages'
import { rankSections } from '@repo/ui/lib/search-list'

const plain = (text: string): string =>
  text.replace(DOCS_TEXT_TAGS, '').replace(DOCS_TEXT_TICKS, '').replace(DOCS_SPACE_RUNS, ' ').trim()

const blockText = (block: DocsBlock): string => {
  if (block.kind === DOCS_BLOCK_KINDS.TEXT || block.kind === DOCS_BLOCK_KINDS.NOTE) return block.text
  if (block.kind === DOCS_BLOCK_KINDS.LIST || block.kind === DOCS_BLOCK_KINDS.STEPS) {
    return block.items.join(' ')
  }
  if (block.kind === DOCS_BLOCK_KINDS.TABLE) return block.rows.flat().join(' ')
  if (block.kind === DOCS_BLOCK_KINDS.CODE) return block.code
  if (block.kind === DOCS_BLOCK_KINDS.WALKTHROUGH) {
    return block.steps.map((step) => `${step.title} ${step.text}`).join(' ')
  }
  return ''
}

const viewPath = (page: DocsPage, view: DocsView): string => {
  const section = page.sections.find((entry) =>
    entry.blocks.some((block) => block.kind === DOCS_BLOCK_KINDS.VIEW && block.view === view),
  )
  return `${docsPagePath(page.slug)}${section ? docsHashOf(section.id) : ''}`
}

const pageEntries = (page: DocsPage): DocsSearchEntry[] => {
  const to = docsPagePath(page.slug)
  const place = docsPlaceOf(to)
  return [
    {
      id: `page:${page.slug}`,
      kind: DOCS_SEARCH_KINDS.PAGE,
      to,
      title: page.title,
      context:
        place.tab.id === DOCS_TABS.DOCUMENTATION
          ? (place.group?.label() ?? place.tab.label())
          : place.tab.label(),
      keywords: [],
      body: plain(page.lede),
    },
    ...page.sections.map((section) => ({
      id: `section:${page.slug}:${section.id}`,
      kind: DOCS_SEARCH_KINDS.SECTION,
      to: `${to}${docsHashOf(section.id)}`,
      title: section.title,
      context: page.title,
      keywords: [],
      body: plain(section.blocks.map(blockText).join(' ')),
    })),
  ]
}

const referenceEntries = (): DocsSearchEntry[] =>
  DOCS_INDEX.resources.flatMap((resource) => [
    {
      id: `resource:${resource.id}`,
      kind: DOCS_SEARCH_KINDS.RESOURCE,
      to: docsResourcePath(resource.id),
      title: resource.title,
      context: m['docs.search.resource'](),
      keywords: [resource.namespace],
      body: plain(resource.summary),
    },
    ...(DOCS_METHODS[resource.id] ?? []).map((method) => ({
      id: `method:${method.name}`,
      kind: DOCS_SEARCH_KINDS.METHOD,
      to: docsMethodPath(resource.id, method.call),
      title: method.title,
      context: method.path,
      verb: method.verb,
      keywords: [
        method.name,
        method.command ?? '',
        method.tool ?? '',
        method.scope,
        method.input.map((field) => field.path).join(' '),
      ],
      body: plain(method.description),
    })),
  ])

const listEntries = (): DocsSearchEntry[] => [
  ...DOCS_INDEX.errors.map((error) => ({
    id: `error:${error.code}`,
    kind: DOCS_SEARCH_KINDS.ERROR,
    to: viewPath(DOCS_PAGE_ERRORS, DOCS_VIEWS.ERRORS),
    title: error.code,
    context: m['docs.search.error']({ status: error.status }),
    keywords: [error.type],
    body: plain(error.message),
  })),
  ...DOCS_INDEX.events.map((event) => ({
    id: `event:${event.type}`,
    kind: DOCS_SEARCH_KINDS.EVENT,
    to: viewPath(DOCS_PAGE_WEBHOOKS, DOCS_VIEWS.EVENTS),
    title: event.type,
    context: m['docs.search.event'](),
    keywords: [],
    body: plain(event.description),
  })),
  ...DOCS_INDEX.scopes.map((scope) => ({
    id: `scope:${scope.id}`,
    kind: DOCS_SEARCH_KINDS.SCOPE,
    to: viewPath(DOCS_PAGE_AUTHENTICATION, DOCS_VIEWS.SCOPES),
    title: scope.id,
    context: m['docs.search.scope'](),
    keywords: [],
    body: plain(scope.description),
  })),
]

let built: DocsSearchSection[] | null = null

export const docsSearchIndex = (): DocsSearchSection[] => {
  built ??= [
    {
      key: 'documentation',
      heading: m['docs.search.documentation'](),
      items: DOCS_PAGES.flatMap(pageEntries),
    },
    { key: 'reference', heading: m['docs.search.reference'](), items: referenceEntries() },
    { key: 'lists', heading: m['docs.search.lists'](), items: listEntries() },
  ]
  return built
}

export const docsSearchStarters = (): DocsSearchSection[] => [
  {
    key: 'pages',
    heading: m['docs.search.pages'](),
    items: docsSearchIndex().flatMap((section) =>
      section.items.filter((entry) => entry.kind === DOCS_SEARCH_KINDS.PAGE),
    ),
  },
]

export const docsSearchHaystacks = (entry: DocsSearchEntry): string[] => [
  entry.title,
  ...entry.keywords,
  entry.context,
  entry.body,
]

export const docsSearchResults = (query: string): DocsSearchSection[] =>
  rankSections(docsSearchIndex(), query, docsSearchHaystacks).map((section) => ({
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

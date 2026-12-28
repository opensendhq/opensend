import { DOCS_BLOCK_KINDS, DOCS_SEARCH_KINDS, DOCS_SEARCH_LIMIT } from '@/constants/docs'
import { DOCS_VIEWS } from '@/constants/docs-views'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import { DOCS_METHODS } from '@/constants/docs-methods.generated'
import { docsMethodPath, docsPagePath, docsResourcePath } from '@/constants/docs-nav'
import { DOCS_PAGES } from '@/constants/docs-pages'
import { DOCS_PAGE_WEBHOOKS } from '@/constants/docs-pages-webhooks'
import { DOCS_PAGE_ERRORS } from '@/constants/docs-pages-errors'
import { DOCS_PAGE_AUTHENTICATION } from '@/constants/docs-pages-authentication'
import { docsHashOf } from '@/lib/docs-blocks'
import { docsPlain } from '@/lib/docs-plain'
import { docsScopesOf } from '@/lib/docs-scopes'
import { docsHeadEntry, docsSearchHaystacks } from '@/lib/docs-search-pages'
import { docsTallyText } from '@/lib/docs-tally'
import type { DocsPage, DocsSearchEntry, DocsSearchSection } from '@/types/interfaces/docs'
import type { DocsBlock, DocsView } from '@/types/types/docs'
import { m } from '@repo/messages/paraglide/messages'
import { rankSections } from '@repo/ui/lib/search-list'

const blockText = (block: DocsBlock): string => {
  if (block.kind === DOCS_BLOCK_KINDS.TEXT || block.kind === DOCS_BLOCK_KINDS.NOTE) return block.text
  if (block.kind === DOCS_BLOCK_KINDS.LIST || block.kind === DOCS_BLOCK_KINDS.STEPS) {
    return block.items.join(' ')
  }
  if (block.kind === DOCS_BLOCK_KINDS.TABLE) return block.rows.flat().join(' ')
  if (block.kind === DOCS_BLOCK_KINDS.CODE) return block.code
  if (block.kind === DOCS_BLOCK_KINDS.TALLY) return docsTallyText(block).join(' ')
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
  return [
    docsHeadEntry(page),
    ...page.sections.map((section) => ({
      id: `section:${page.slug}:${section.id}`,
      kind: DOCS_SEARCH_KINDS.SECTION,
      to: `${to}${docsHashOf(section.id)}`,
      title: section.title,
      context: page.title,
      keywords: [],
      body: docsPlain(section.blocks.map(blockText).join(' ')),
    })),
  ]
}

const referenceEntries = (): DocsSearchEntry[] =>
  DOCS_RESOURCES.flatMap((resource) => [
    {
      id: `resource:${resource.id}`,
      kind: DOCS_SEARCH_KINDS.RESOURCE,
      to: docsResourcePath(resource.id),
      title: resource.title,
      context: m['docs.search.resource'](),
      keywords: [resource.namespace],
      body: docsPlain(resource.summary),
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
        ...docsScopesOf(method),
        method.input.map((field) => field.path).join(' '),
      ],
      body: docsPlain(method.description),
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
    body: docsPlain(error.message),
  })),
  ...DOCS_INDEX.events.map((event) => ({
    id: `event:${event.type}`,
    kind: DOCS_SEARCH_KINDS.EVENT,
    to: viewPath(DOCS_PAGE_WEBHOOKS, DOCS_VIEWS.EVENTS),
    title: event.type,
    context: m['docs.search.event'](),
    keywords: [],
    body: docsPlain(event.description),
  })),
  ...DOCS_INDEX.scopes.map((scope) => ({
    id: `scope:${scope.id}`,
    kind: DOCS_SEARCH_KINDS.SCOPE,
    to: viewPath(DOCS_PAGE_AUTHENTICATION, DOCS_VIEWS.SCOPES),
    title: scope.id,
    context: m['docs.search.scope'](),
    keywords: [],
    body: docsPlain(scope.description),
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

export const docsSearchResults = (query: string): DocsSearchSection[] =>
  rankSections(docsSearchIndex(), query, docsSearchHaystacks).map((section) => ({
    key: section.key,
    heading: section.heading ?? '',
    items: section.items.slice(0, DOCS_SEARCH_LIMIT),
  }))

import {
  DOCS_ARGUMENTS_ID,
  DOCS_ERROR_CLASS,
  DOCS_FACES,
  DOCS_FLAG_MARK,
  DOCS_FLAGS_ID,
  DOCS_FLAGS_TAIL,
  DOCS_FIELD_PLACE_ORDER,
  DOCS_FIELD_PLACES,
  DOCS_FIELD_ROOT,
  DOCS_INPUT_ID,
  DOCS_KEY_ENV,
  DOCS_PATH_PIECES,
  DOCS_PATH_SLOT,
  DOCS_UPPER,
  DOCS_URL_ENV,
} from '@/constants/docs'
import { docsFaceMethods, docsSdkArguments, docsSdkName } from '@/constants/docs-faces'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import {
  DOCS_API_PATH,
  DOCS_CLI_PATH,
  DOCS_CLI_TAB,
  DOCS_DOCUMENTATION_TAB,
  DOCS_MCP_PATH,
  DOCS_MCP_TAB,
  DOCS_NAV,
  DOCS_NAV_LINKS,
  DOCS_NAV_PAGES,
  DOCS_REFERENCE_TAB,
  DOCS_SDK_PATH,
  DOCS_SDK_TAB,
} from '@/constants/docs-nav'
import { DOCS_FIELD_PLACE_TITLES } from '@/constants/docs-tester'
import type {
  DocsAnchor,
  DocsFieldGroup,
  DocsFieldSection,
  DocsNavItem,
  DocsNavLink,
  DocsNavTab,
  DocsPage,
  DocsPageHead,
  DocsPiece,
  DocsPlace,
} from '@/types/interfaces/docs'
import type { DocsFace, DocsFieldPlace } from '@/types/types/docs'
import { DASHBOARD_BODY_METHODS } from '@repo/api/constants/dashboard'
import { productTitle } from '@repo/api/constants/product-config'
import type {
  DashboardDocsField,
  DashboardDocsMethod,
  DashboardDocsResource,
} from '@repo/api/types/interfaces/dashboard-docs'
import { m } from '@repo/messages/paraglide/messages'
import {
  SITE_META_ARTICLE_KIND,
  SITE_META_DESCRIPTION,
  SITE_META_REFERENCE_KIND,
  SITE_META_TITLE_SHOWN,
} from '@/constants/site-meta'
import { docsPlain } from '@/lib/docs-plain'
import { siteDescriptionWithin } from '@/lib/site-description'
import { withShareMeta } from '@/lib/site-meta'
import type { SiteCrumb } from '@/types/interfaces/site-meta'
import { canonicalPath } from '@repo/ui/lib/site-urls'
import type { BreadcrumbItem } from '@repo/ui/types/interfaces/shell'
import type { MetaDescriptor } from 'react-router'

export const docsHeadOf = (slug: string | undefined): DocsPageHead | undefined =>
  DOCS_NAV_PAGES.find((page) => page.slug === (slug ?? ''))

export const docsResourceOf = (id: string | undefined): DashboardDocsResource | undefined =>
  DOCS_RESOURCES.find((resource) => resource.id === id)

export const docsPageAnchors = (page: DocsPage): DocsAnchor[] =>
  page.sections.map((section) => ({ id: section.id, label: section.title }))

export const docsNeighbours = (pathname: string): Array<DocsNavLink | null> => {
  const path = canonicalPath(pathname)
  const here = DOCS_NAV_LINKS.find((link) => link.to === path)
  const line = DOCS_NAV_LINKS.filter((link) => link.under === here?.under)
  const index = here ? line.indexOf(here) : -1
  if (index < 0) return [null, null]
  return [line[index - 1] ?? null, line[index + 1] ?? null]
}

export const docsTrail = (pathname: string, title: string): SiteCrumb[] => {
  const path = canonicalPath(pathname)
  const root = DOCS_DOCUMENTATION_TAB
  const holds = (item: DocsNavItem): boolean =>
    item.to === path || (item.items ?? []).some((child) => child.to === path)
  const tab = DOCS_NAV.find((candidate) =>
    candidate.groups.some((group) => group.items.some(holds)),
  )
  const parent = tab?.groups
    .flatMap((group) => group.items)
    .find((item) => (item.items ?? []).some((child) => child.to === path))

  return [
    { name: root.label(), path: root.to },
    ...(tab && tab.to !== root.to && tab.to !== path
      ? [{ name: tab.label(), path: tab.to }]
      : []),
    ...(parent ? [{ name: parent.label, path: parent.to }] : []),
    ...(path === root.to ? [] : [{ name: title, path }]),
  ]
}

const docsTitleOf = (title: string): string => {
  const whole = productTitle(m['docs.meta.title']({ page: title }))
  return whole.length > SITE_META_TITLE_SHOWN ? productTitle(title) : whole
}

export const docsMeta = (
  title: string,
  description: string,
  pathname: string,
  crumb: string = title,
): MetaDescriptor[] =>
  withShareMeta(
    pathname,
    [
      { title: docsTitleOf(title) },
      { name: SITE_META_DESCRIPTION, content: siteDescriptionWithin(docsPlain(description)) },
    ],
    {
      kind: canonicalPath(pathname).startsWith(`${DOCS_API_PATH}/`)
        ? SITE_META_REFERENCE_KIND
        : SITE_META_ARTICLE_KIND,
      trail: docsTrail(pathname, crumb),
    },
  )

export const docsMethodSummary = ({ description }: DashboardDocsMethod): string =>
  siteDescriptionWithin(docsPlain(description))

export const docsPageMeta = (page: DocsPageHead, pathname: string): MetaDescriptor[] =>
  docsMeta(
    page.meta?.title ?? page.title,
    page.meta?.description ?? page.lede,
    pathname,
    page.label ?? page.title,
  )

export const docsInReference = (path: string): boolean =>
  path === DOCS_API_PATH || path.startsWith(`${DOCS_API_PATH}/`)

export const docsFaceOf = (pathname: string): DocsFace => {
  const path = canonicalPath(pathname)
  if (path.startsWith(`${DOCS_SDK_PATH}/`)) return DOCS_FACES.SDK
  if (path.startsWith(`${DOCS_CLI_PATH}/`)) return DOCS_FACES.CLI
  if (path.startsWith(`${DOCS_MCP_PATH}/`)) return DOCS_FACES.MCP
  return DOCS_FACES.REST
}

const tabOf = (path: string): DocsNavTab => {
  const face = docsFaceOf(path)
  if (face === DOCS_FACES.SDK) return DOCS_SDK_TAB
  if (face === DOCS_FACES.CLI) return DOCS_CLI_TAB
  if (face === DOCS_FACES.MCP) return DOCS_MCP_TAB
  return docsInReference(path) ? DOCS_REFERENCE_TAB : DOCS_DOCUMENTATION_TAB
}

export const docsPlaceOf = (pathname: string): DocsPlace => {
  const path = canonicalPath(pathname)
  for (const tab of DOCS_NAV) {
    for (const group of tab.groups) {
      for (const item of group.items) {
        if (item.to === path) return { tab, group, parent: null, item }
        const child = item.items?.find((entry) => entry.to === path)
        if (child) return { tab, group, parent: item, item: child }
      }
    }
  }
  return { tab: tabOf(path), group: null, parent: null, item: null }
}

export const docsCrumbsOf = (place: DocsPlace): BreadcrumbItem[] => [
  { id: place.tab.id, label: place.tab.label(), href: place.tab.to },
  ...(place.group ? [{ id: place.group.id, label: place.group.label() }] : []),
  ...(place.parent
    ? [{ id: place.parent.to, label: place.parent.label, href: place.parent.to }]
    : []),
]

export const docsPathSlots = (path: string): string[] =>
  [...path.matchAll(DOCS_PATH_SLOT)].map((match) => match[1] ?? '')

export const docsPathPieces = (path: string): string[] =>
  path.split(DOCS_PATH_PIECES).filter((piece) => piece !== '')

export const docsIsSlot = (piece: string): boolean => docsPathSlots(piece).length > 0

export const docsFieldRoot = (path: string): string => path.match(DOCS_FIELD_ROOT)?.[0] ?? path

export const docsFieldGroups = (method: DashboardDocsMethod): DocsFieldGroup[] => {
  const slots = docsPathSlots(method.path)
  const rest: DocsFieldPlace = DASHBOARD_BODY_METHODS.includes(method.verb)
    ? DOCS_FIELD_PLACES.BODY
    : DOCS_FIELD_PLACES.QUERY
  return DOCS_FIELD_PLACE_ORDER.map((place) => ({
    place,
    fields: method.input.filter(
      (field) =>
        (slots.includes(docsFieldRoot(field.path)) ? DOCS_FIELD_PLACES.PATH : rest) === place,
    ),
  })).filter((group) => group.fields.length > 0)
}

const docsKebab = (name: string): string =>
  name.replace(DOCS_UPPER, (letter) => `-${letter.toLowerCase()}`)

export const docsCliFields = (method: DashboardDocsMethod): DashboardDocsField[] => {
  const ids = docsPathSlots(method.path)
  return method.input.map((field) => {
    if (field.depth > 0) return field
    if (ids.includes(field.path)) return { ...field, path: `<${docsKebab(field.path)}>` }
    return { ...field, path: `${DOCS_FLAG_MARK}${docsKebab(field.path)}` }
  })
}

export const docsCliTail = (method: DashboardDocsMethod): string => {
  const ids = docsPathSlots(method.path)
  const flagged = method.input.some((field) => field.depth === 0 && !ids.includes(field.path))
  return `${ids.map((id) => ` <${docsKebab(id)}>`).join('')}${flagged ? DOCS_FLAGS_TAIL : ''}`
}

export const docsFieldSections = (face: DocsFace, method: DashboardDocsMethod): DocsFieldSection[] => {
  if (face === DOCS_FACES.REST) {
    return docsFieldGroups(method).map((group) => ({
      id: group.place,
      title: DOCS_FIELD_PLACE_TITLES[group.place],
      fields: group.fields,
    }))
  }
  if (method.input.length === 0) return []
  if (face === DOCS_FACES.CLI) {
    return [{ id: DOCS_FLAGS_ID, title: () => m['docs.method.flags'](), fields: docsCliFields(method) }]
  }
  return [
    face === DOCS_FACES.SDK
      ? { id: DOCS_INPUT_ID, title: () => m['docs.method.input'](), fields: method.input }
      : {
          id: DOCS_ARGUMENTS_ID,
          title: () => m['docs.method.arguments'](),
          fields: method.input,
        },
  ]
}

export const docsFaceResourceOf = (
  face: DocsFace,
  id: string | undefined,
): DashboardDocsResource | undefined => {
  const resource = docsResourceOf(id)
  return resource && docsFaceMethods(face, resource.methods).length > 0 ? resource : undefined
}

export const docsFacePieces = (face: DocsFace, method: DashboardDocsMethod): DocsPiece[] => {
  if (face === DOCS_FACES.SDK) {
    return [
      { text: docsSdkName(method), quiet: false },
      { text: `(${docsSdkArguments(method).join(', ')})`, quiet: true },
    ]
  }
  if (face === DOCS_FACES.CLI) {
    return [
      { text: method.command ?? '', quiet: false },
      { text: docsCliTail(method), quiet: true },
    ]
  }
  if (face === DOCS_FACES.MCP) return [{ text: method.tool ?? '', quiet: false }]
  return docsPathPieces(method.path).map((text) => ({ text, quiet: docsIsSlot(text) }))
}

export const docsReturnsNote = (face: DocsFace): string | null => {
  if (face === DOCS_FACES.SDK) {
    return `${m['docs.method.sdkAnswer']()} ${m['docs.method.sdkThrows']({ error: DOCS_ERROR_CLASS })}`
  }
  if (face === DOCS_FACES.CLI) {
    return `${m['docs.method.cliAnswer']()} ${m['docs.method.cliRefused']()}`
  }
  if (face === DOCS_FACES.MCP) {
    return `${m['docs.method.toolAnswer']()} ${m['docs.method.toolRefused']()}`
  }
  return null
}

export const docsResourceNote = (face: DocsFace): string => {
  if (face === DOCS_FACES.SDK) return m['docs.resource.sdkSetup']()
  if (face === DOCS_FACES.CLI) return m['docs.resource.cliSetup']({ key: DOCS_KEY_ENV })
  if (face === DOCS_FACES.MCP) return m['docs.resource.mcpSetup']()
  return m['docs.resource.setup']({ url: DOCS_URL_ENV, key: DOCS_KEY_ENV })
}

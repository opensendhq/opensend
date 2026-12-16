import { DASHBOARD_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import { DOCS_FACES, DOCS_TABS } from '@/constants/docs'
import {
  docsFaceMethodPath,
  docsFaceMethods,
  docsFaceResourcePath,
} from '@/constants/docs-faces'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_PAGE_AUTOMATIONS } from '@/constants/docs-pages-automations'
import { DOCS_PAGE_CONNECTIONS } from '@/constants/docs-pages-connections'
import {
  DOCS_HOSTING_CHOOSE_SECTION,
  DOCS_HOSTING_OPEN_EMAIL_SECTION,
  DOCS_HOSTING_PLATFORM_SECTION,
  DOCS_HOSTING_SMTP_SECTION,
  DOCS_PAGE_HOSTING,
} from '@/constants/docs-pages-hosting'
import {
  DOCS_PAGE_BROADCASTS,
  DOCS_PAGE_DOMAINS,
  DOCS_PAGE_RECEIVING,
  DOCS_PAGE_SENDING,
  DOCS_PAGE_SUPPRESSIONS,
  DOCS_PAGE_TEMPLATES,
  DOCS_PAGE_WEBHOOKS,
} from '@/constants/docs-pages-guides'
import {
  DOCS_PAGE_CLI,
  DOCS_PAGE_CLI_COMMANDS,
  DOCS_PAGE_CLI_PROFILES,
  DOCS_PAGE_CLI_SCRIPTING,
} from '@/constants/docs-pages-cli'
import {
  DOCS_PAGE_API,
  DOCS_PAGE_ERRORS,
  DOCS_PAGE_LIMITS,
  DOCS_PAGE_MCP,
  DOCS_PAGE_SDK,
} from '@/constants/docs-pages-reference'
import { DOCS_PAGE_RESEND } from '@/constants/docs-pages-resend'
import { DOCS_PAGE_SANDBOX } from '@/constants/docs-pages-sandbox'
import { DOCS_PAGE_AUTHENTICATION, DOCS_PAGE_START } from '@/constants/docs-pages-start'
import { HOMEPAGE_AGENT_LINKS, HOMEPAGE_BUILDER_LINKS } from '@/constants/homepage-site'
import type {
  DocsNavGroup,
  DocsNavItem,
  DocsNavLink,
  DocsNavTab,
  DocsPage,
  DocsResourceArea,
} from '@/types/interfaces/docs'
import type { HomepageSiteLink } from '@/types/interfaces/homepage'
import type { DocsFace } from '@/types/types/docs'
import { BookOpenText, Code, Package, PlugsConnected, Terminal } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_NAMESPACES } from '@repo/api/constants/dashboard-sets'
import { fillPath } from '@repo/api/constants/paths'
import type { DashboardDocsResource } from '@repo/api/types/interfaces/dashboard-docs'
import { m } from '@repo/messages/paraglide/messages'
import {
  SITE_CHANGELOG_CLI_PATH,
  SITE_CHANGELOG_DOTNET_PATH,
  SITE_CHANGELOG_GO_PATH,
  SITE_CHANGELOG_JAVA_PATH,
  SITE_CHANGELOG_LARAVEL_PATH,
  SITE_CHANGELOG_PHP_PATH,
  SITE_CHANGELOG_RUST_PATH,
  SITE_CHANGELOG_PYTHON_PATH,
  SITE_CHANGELOG_RUBY_PATH,
  SITE_CHANGELOG_SDK_PATH,
  SITE_CHANGELOG_SERVER_PATH,
} from '@/constants/site-changelog-sets'

export const docsPagePath = (slug: string): string =>
  slug ? fillPath(APP_PATHS.DOCS_TOPIC, { topic: slug }) : APP_PATHS.DOCS

export const docsResourcePath = (resource: string): string =>
  docsFaceResourcePath(DOCS_FACES.REST, resource)

export const docsMethodPath = (resource: string, method: string): string =>
  docsFaceMethodPath(DOCS_FACES.REST, resource, method)

const pageItem = (page: DocsPage): DocsNavItem => ({
  to: docsPagePath(page.slug),
  label: page.title,
})

const outsideItem = (link: HomepageSiteLink): DocsNavItem => ({
  to: link.to ?? link.href ?? APP_PATHS.AGENTS,
  label: link.title(),
  outside: true,
})

const resourceItem =
  (face: DocsFace) =>
  (resource: DashboardDocsResource): DocsNavItem => ({
    to: docsFaceResourcePath(face, resource.id),
    label: resource.title,
    items: docsFaceMethods(face, resource.methods).map((method) => ({
      to: docsFaceMethodPath(face, resource.id, method.call),
      label: method.title,
      ...(face === DOCS_FACES.REST ? { verb: method.verb } : {}),
    })),
  })

const resourcesOf = (face: DocsFace): DashboardDocsResource[] =>
  DOCS_INDEX.resources.filter((resource) => docsFaceMethods(face, resource.methods).length > 0)

export const DOCS_START_PAGES: DocsPage[] = [
  DOCS_PAGE_START,
  DOCS_PAGE_AUTHENTICATION,
  DOCS_PAGE_SANDBOX,
]

export const DOCS_EMAIL_PAGES: DocsPage[] = [
  DOCS_PAGE_SENDING,
  DOCS_PAGE_RECEIVING,
  DOCS_PAGE_DOMAINS,
  DOCS_PAGE_TEMPLATES,
  DOCS_PAGE_BROADCASTS,
  DOCS_PAGE_AUTOMATIONS,
  DOCS_PAGE_SUPPRESSIONS,
]

export const DOCS_INTEGRATE_PAGES: DocsPage[] = [
  DOCS_PAGE_WEBHOOKS,
  DOCS_PAGE_CONNECTIONS,
  DOCS_PAGE_RESEND,
]

export const DOCS_HOSTING_PAGES: DocsPage[] = [DOCS_PAGE_HOSTING]

export const DOCS_SDK_PAGES: DocsPage[] = [DOCS_PAGE_SDK]

export const DOCS_CLI_PAGES: DocsPage[] = [
  DOCS_PAGE_CLI,
  DOCS_PAGE_CLI_PROFILES,
  DOCS_PAGE_CLI_COMMANDS,
  DOCS_PAGE_CLI_SCRIPTING,
]

export const DOCS_MCP_PAGES: DocsPage[] = [DOCS_PAGE_MCP]

export const DOCS_OVERVIEW_PAGES: DocsPage[] = [DOCS_PAGE_ERRORS, DOCS_PAGE_LIMITS]

export const DOCS_PAGES: DocsPage[] = [
  ...DOCS_START_PAGES,
  ...DOCS_EMAIL_PAGES,
  ...DOCS_INTEGRATE_PAGES,
  ...DOCS_HOSTING_PAGES,
  ...DOCS_SDK_PAGES,
  ...DOCS_CLI_PAGES,
  ...DOCS_MCP_PAGES,
  DOCS_PAGE_API,
  ...DOCS_OVERVIEW_PAGES,
]

export const DOCS_API_PATH: string = docsPagePath(DOCS_PAGE_API.slug)

export const DOCS_SDK_PATH: string = docsPagePath(DOCS_PAGE_SDK.slug)

export const DOCS_CLI_PATH: string = docsPagePath(DOCS_PAGE_CLI.slug)

export const DOCS_MCP_PATH: string = docsPagePath(DOCS_PAGE_MCP.slug)

export const DOCS_RESOURCE_AREAS: DocsResourceArea[] = [
  {
    id: 'messaging',
    label: () => m['docs.nav.messaging'](),
    namespaces: [
      DASHBOARD_NAMESPACES.EMAILS,
      DASHBOARD_NAMESPACES.INBOUND,
      DASHBOARD_NAMESPACES.TEMPLATES,
      DASHBOARD_NAMESPACES.IMAGES,
      DASHBOARD_NAMESPACES.BROADCASTS,
      DASHBOARD_NAMESPACES.AUDIENCES,
      DASHBOARD_NAMESPACES.CONTACTS,
      DASHBOARD_NAMESPACES.CONTACT_PROPERTIES,
      DASHBOARD_NAMESPACES.TOPICS,
      DASHBOARD_NAMESPACES.SUPPRESSIONS,
      DASHBOARD_NAMESPACES.AUTOMATIONS,
      DASHBOARD_NAMESPACES.RUNS,
      DASHBOARD_NAMESPACES.EVENTS,
      DASHBOARD_NAMESPACES.METRICS,
    ],
  },
  {
    id: 'developers',
    label: () => m['docs.nav.developers'](),
    namespaces: [
      DASHBOARD_NAMESPACES.DOMAINS,
      DASHBOARD_NAMESPACES.API_KEYS,
      DASHBOARD_NAMESPACES.WEBHOOKS,
      DASHBOARD_NAMESPACES.LOGS,
      DASHBOARD_NAMESPACES.METHODS,
    ],
  },
  {
    id: 'workspace',
    label: () => m['docs.nav.workspace'](),
    namespaces: [
      DASHBOARD_NAMESPACES.WORKSPACE,
      DASHBOARD_NAMESPACES.MEMBERS,
      DASHBOARD_NAMESPACES.BILLING,
      DASHBOARD_NAMESPACES.SERVER,
      DASHBOARD_NAMESPACES.ACCOUNT,
      DASHBOARD_NAMESPACES.ASK,
    ],
  },
]

export const DOCS_PLACED_NAMESPACES: string[] = DOCS_RESOURCE_AREAS.flatMap(
  (area) => area.namespaces,
)

export const docsAreaGroups = (face: DocsFace): DocsNavGroup[] =>
  [
    ...DOCS_RESOURCE_AREAS.map((area) => ({
      id: area.id,
      label: area.label,
      items: area.namespaces.flatMap((namespace) =>
        resourcesOf(face)
          .filter((resource) => resource.namespace === namespace)
          .map(resourceItem(face)),
      ),
    })),
    {
      id: 'more',
      label: () => m['docs.nav.more'](),
      items: resourcesOf(face)
        .filter((resource) => !DOCS_PLACED_NAMESPACES.includes(resource.namespace))
        .map(resourceItem(face)),
    },
  ].filter((group) => group.items.length > 0)

export const DOCS_DOCUMENTATION_TAB: DocsNavTab = {
  id: DOCS_TABS.DOCUMENTATION,
  label: () => m['docs.tabs.documentation'](),
  icon: BookOpenText,
  to: APP_PATHS.DOCS,
  groups: [
    { id: 'start', label: () => m['docs.nav.start'](), items: DOCS_START_PAGES.map(pageItem) },
    { id: 'email', label: () => m['docs.nav.email'](), items: DOCS_EMAIL_PAGES.map(pageItem) },
    {
      id: 'integrate',
      label: () => m['docs.nav.integrate'](),
      items: DOCS_INTEGRATE_PAGES.map(pageItem),
    },
    {
      id: 'hosting',
      label: () => m['docs.nav.hosting'](),
      items: DOCS_HOSTING_PAGES.map(pageItem),
    },
  ],
}

export const DOCS_REFERENCE_TAB: DocsNavTab = {
  id: DOCS_TABS.REFERENCE,
  label: () => m['docs.tabs.reference'](),
  icon: Code,
  to: DOCS_API_PATH,
  groups: [
    {
      id: 'overview',
      label: () => m['docs.nav.overview'](),
      items: [DOCS_PAGE_API, ...DOCS_OVERVIEW_PAGES].map(pageItem),
    },
    ...docsAreaGroups(DOCS_FACES.REST),
  ],
}

export const DOCS_SDK_TAB: DocsNavTab = {
  id: DOCS_TABS.SDK,
  label: () => m['docs.tabs.sdk'](),
  icon: Package,
  to: DOCS_SDK_PATH,
  groups: [
    { id: 'start', label: () => m['docs.nav.start'](), items: DOCS_SDK_PAGES.map(pageItem) },
    ...docsAreaGroups(DOCS_FACES.SDK),
  ],
}

export const DOCS_CLI_TAB: DocsNavTab = {
  id: DOCS_TABS.CLI,
  label: () => m['docs.tabs.cli'](),
  icon: Terminal,
  to: DOCS_CLI_PATH,
  groups: [
    { id: 'start', label: () => m['docs.nav.start'](), items: DOCS_CLI_PAGES.map(pageItem) },
    ...docsAreaGroups(DOCS_FACES.CLI),
  ],
}

export const DOCS_MCP_TAB: DocsNavTab = {
  id: DOCS_TABS.MCP,
  label: () => m['docs.tabs.mcp'](),
  icon: PlugsConnected,
  to: DOCS_MCP_PATH,
  groups: [
    { id: 'start', label: () => m['docs.nav.start'](), items: DOCS_MCP_PAGES.map(pageItem) },
    {
      id: 'clients',
      label: () => m['docs.nav.clients'](),
      items: [...HOMEPAGE_AGENT_LINKS, ...HOMEPAGE_BUILDER_LINKS].map(outsideItem),
    },
    ...docsAreaGroups(DOCS_FACES.MCP),
  ],
}

export const DOCS_NAV: DocsNavTab[] = [
  DOCS_DOCUMENTATION_TAB,
  DOCS_REFERENCE_TAB,
  DOCS_SDK_TAB,
  DOCS_CLI_TAB,
  DOCS_MCP_TAB,
]

export const DOCS_NAV_LINKS: DocsNavLink[] = DOCS_NAV.flatMap((tab) =>
  tab.groups.flatMap((group) =>
    group.items
      .filter((item) => !item.outside)
      .flatMap((item) => [
        { to: item.to, label: item.label },
        ...(item.items ?? []).map((child) => ({ to: child.to, label: child.label })),
      ]),
  ),
)

const refKey = (namespace: string): string =>
  `ref${namespace.charAt(0).toUpperCase()}${namespace.slice(1)}`

export const DOCS_LINKS: Record<string, string> = {
  start: APP_PATHS.DOCS,
  ...Object.fromEntries(
    DOCS_PAGES.filter((page) => page.slug).map((page) => [page.slug, docsPagePath(page.slug)]),
  ),
  ...Object.fromEntries(
    DOCS_INDEX.resources.map((resource) => [
      refKey(resource.namespace),
      docsResourcePath(resource.id),
    ]),
  ),
  dashboardKeys: `${DASHBOARD_SURFACE_ORIGIN}${APP_PATHS.DASHBOARD_API_KEYS}`,
  dashboardDomains: `${DASHBOARD_SURFACE_ORIGIN}${APP_PATHS.DASHBOARD_DOMAINS}`,
  dashboardWebhooks: `${DASHBOARD_SURFACE_ORIGIN}${APP_PATHS.DASHBOARD_WEBHOOKS}`,
  changelogSdk: SITE_CHANGELOG_SDK_PATH,
  changelogCli: SITE_CHANGELOG_CLI_PATH,
  changelogPython: SITE_CHANGELOG_PYTHON_PATH,
  changelogRuby: SITE_CHANGELOG_RUBY_PATH,
  changelogGo: SITE_CHANGELOG_GO_PATH,
  changelogPhp: SITE_CHANGELOG_PHP_PATH,
  changelogLaravel: SITE_CHANGELOG_LARAVEL_PATH,
  changelogJava: SITE_CHANGELOG_JAVA_PATH,
  changelogDotnet: SITE_CHANGELOG_DOTNET_PATH,
  changelogRust: SITE_CHANGELOG_RUST_PATH,
  changelogServer: SITE_CHANGELOG_SERVER_PATH,
  selfHostingSmtp: `${docsPagePath(DOCS_PAGE_HOSTING.slug)}#${DOCS_HOSTING_SMTP_SECTION}`,
  selfHostingChoose: `${docsPagePath(DOCS_PAGE_HOSTING.slug)}#${DOCS_HOSTING_CHOOSE_SECTION}`,
  selfHostingPlatform: `${docsPagePath(DOCS_PAGE_HOSTING.slug)}#${DOCS_HOSTING_PLATFORM_SECTION}`,
  selfHostingOpenEmail: `${docsPagePath(DOCS_PAGE_HOSTING.slug)}#${DOCS_HOSTING_OPEN_EMAIL_SECTION}`,
  hostingChoice: APP_PATHS.HOSTING_CHOICE,
}

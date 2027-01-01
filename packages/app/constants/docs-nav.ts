import { AGENT_INSTALL_CLAUDE_SECTION } from '@/constants/agent-installs'
import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { DOCS_FACES, DOCS_TABS, DOCS_TOOL_TAG } from '@/constants/docs'
import {
  DOCS_BOUNCE_GROUP_ORDER,
  DOCS_BOUNCE_GROUP_TITLES,
  DOCS_BOUNCE_HEADS,
  DOCS_BOUNCE_HUB,
} from '@/constants/docs-bounce-heads'
import { DOCS_DNS_GROUPS, DOCS_DNS_GUIDES } from '@/constants/docs-dns-heads'
import { DOCS_DNS_ICON, DOCS_DNS_ICONS } from '@/constants/docs-dns-icons'
import { DOCS_GUIDE_GROUPS, DOCS_GUIDE_PAGES } from '@/constants/docs-guide-heads'
import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_MOVE_GUIDES } from '@/constants/docs-move-heads'
import {
  DOCS_HOSTING_CHOOSE_SECTION,
  DOCS_HOSTING_INSTALL_SECTION,
  DOCS_WAY_SECTIONS,
} from '@/constants/docs-hosting'
import { DOCS_WAY_HEADS, DOCS_WAY_PAGES } from '@/constants/docs-way-heads'
import { DOCS_WAY_ICONS } from '@/constants/docs-way-icons'
import { SITE_TOOLS, siteToolPath } from '@/constants/site-tools'
import { DASHBOARD_SURFACE_ORIGIN } from '@/constants/web-surfaces'
import {
  docsFaceMethodPath,
  docsFaceMethods,
  docsFaceResourcePath,
} from '@/constants/docs-faces'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import { HOMEPAGE_AGENT_LINKS, HOMEPAGE_BUILDER_LINKS } from '@/constants/homepage-site'
import { docsTagOf } from '@/lib/docs-tag'
import type {
  DocsNavGroup,
  DocsNavItem,
  DocsNavLink,
  DocsNavTab,
  DocsPageHead,
  DocsResourceArea,
} from '@/types/interfaces/docs'
import type { HomepageSiteLink } from '@/types/interfaces/homepage'
import type { DocsFace } from '@/types/types/docs'
import { BookOpenText, Code, Package, Terminal } from '@phosphor-icons/react'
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
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'

export const docsPagePath = (slug: string): string =>
  slug ? fillPath(APP_PATHS.DOCS_TOPIC, { topic: slug }) : APP_PATHS.DOCS

export const docsResourcePath = (resource: string): string =>
  docsFaceResourcePath(DOCS_FACES.REST, resource)

export const docsMethodPath = (resource: string, method: string): string =>
  docsFaceMethodPath(DOCS_FACES.REST, resource, method)

const pageItem = (page: DocsPageHead): DocsNavItem => ({
  to: docsPagePath(page.slug),
  label: page.label ?? page.title,
})

const quickstartsItem: DocsNavItem = {
  ...pageItem(DOCS_HEADS.QUICKSTARTS),
  items: DOCS_GUIDE_GROUPS.flatMap((group) =>
    group.heads.map((head, index) => ({
      ...pageItem(head),
      mark: head.mark,
      aside: true,
      ...(index === 0 ? { caption: group.label } : {}),
    })),
  ),
}

const dnsItem: DocsNavItem = {
  ...pageItem(DOCS_HEADS.DNS),
  items: DOCS_DNS_GROUPS.flatMap((group) =>
    group.heads.map((head, index) => ({
      ...pageItem(head),
      ...(head.mark ? { mark: head.mark } : { icon: DOCS_DNS_ICONS[head.slug] ?? DOCS_DNS_ICON }),
      aside: true,
      ...(index === 0 ? { caption: group.label } : {}),
    })),
  ),
}

const bouncesItem: DocsNavItem = {
  ...pageItem(DOCS_BOUNCE_HUB),
  items: DOCS_BOUNCE_GROUP_ORDER.flatMap((group) =>
    Object.values(DOCS_BOUNCE_HEADS)
      .filter((head) => head.group === group)
      .map((head, index) => ({
        ...pageItem(head),
        aside: true,
        ...(index === 0 ? { caption: () => DOCS_BOUNCE_GROUP_TITLES[group] } : {}),
      })),
  ),
}

const migrateItem: DocsNavItem = {
  ...pageItem(DOCS_HEADS.MIGRATE),
  items: DOCS_MOVE_GUIDES.map((head) => ({ ...pageItem(head), mark: head.mark, aside: true })),
}

const hostingItem: DocsNavItem = {
  ...pageItem(DOCS_HEADS.HOSTING),
  items: DOCS_WAY_PAGES.map((head) => ({
    ...pageItem(head),
    icon: DOCS_WAY_ICONS[head.slug],
    aside: true,
  })),
}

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
  DOCS_RESOURCES.filter((resource) => docsFaceMethods(face, resource.methods).length > 0)

export const DOCS_START_PAGES: DocsPageHead[] = [
  DOCS_HEADS.START,
  DOCS_HEADS.QUICKSTARTS,
  DOCS_HEADS.AUTHENTICATION,
  DOCS_HEADS.SANDBOX,
]

export const DOCS_EMAIL_PAGES: DocsPageHead[] = [
  DOCS_HEADS.SENDING,
  DOCS_HEADS.RECEIVING,
  DOCS_HEADS.INBOXES,
  DOCS_HEADS.DOMAINS,
  DOCS_HEADS.DNS,
  DOCS_HEADS.TEMPLATES,
  DOCS_HEADS.BROADCASTS,
  DOCS_HEADS.AUTOMATIONS,
  DOCS_HEADS.SUPPRESSIONS,
  DOCS_BOUNCE_HUB,
]

export const DOCS_INTEGRATE_PAGES: DocsPageHead[] = [
  DOCS_HEADS.WEBHOOKS,
  DOCS_HEADS.CONNECTIONS,
  DOCS_HEADS.MIGRATE,
]

export const DOCS_HOSTING_PAGES: DocsPageHead[] = [DOCS_HEADS.HOSTING]

export const DOCS_SDK_PAGES: DocsPageHead[] = [DOCS_HEADS.SDK]

export const DOCS_CLI_PAGES: DocsPageHead[] = [
  DOCS_HEADS.CLI,
  DOCS_HEADS.CLI_PROFILES,
  DOCS_HEADS.CLI_COMMANDS,
  DOCS_HEADS.CLI_SCRIPTING,
]

export const DOCS_MCP_PAGES: DocsPageHead[] = [DOCS_HEADS.MCP]

export const DOCS_OVERVIEW_PAGES: DocsPageHead[] = [DOCS_HEADS.ERRORS, DOCS_HEADS.LIMITS]

export const DOCS_NAV_PAGES: DocsPageHead[] = [
  ...DOCS_START_PAGES,
  ...DOCS_GUIDE_PAGES,
  ...DOCS_EMAIL_PAGES,
  ...DOCS_DNS_GUIDES,
  ...Object.values(DOCS_BOUNCE_HEADS),
  ...DOCS_INTEGRATE_PAGES,
  ...DOCS_MOVE_GUIDES,
  ...DOCS_HOSTING_PAGES,
  ...DOCS_WAY_PAGES,
  ...DOCS_SDK_PAGES,
  ...DOCS_CLI_PAGES,
  ...DOCS_MCP_PAGES,
  DOCS_HEADS.API,
  ...DOCS_OVERVIEW_PAGES,
]

export const DOCS_API_PATH: string = docsPagePath(DOCS_HEADS.API.slug)

export const DOCS_SDK_PATH: string = docsPagePath(DOCS_HEADS.SDK.slug)

export const DOCS_CLI_PATH: string = docsPagePath(DOCS_HEADS.CLI.slug)

export const DOCS_MCP_PATH: string = docsPagePath(DOCS_HEADS.MCP.slug)

export const DOCS_RESOURCE_AREAS: DocsResourceArea[] = [
  {
    id: 'messaging',
    label: () => m['docs.nav.messaging'](),
    namespaces: [
      DASHBOARD_NAMESPACES.EMAILS,
      DASHBOARD_NAMESPACES.INBOUND,
      DASHBOARD_NAMESPACES.INBOXES,
      DASHBOARD_NAMESPACES.THREADS,
      DASHBOARD_NAMESPACES.DRAFTS,
      DASHBOARD_NAMESPACES.LABELS,
      DASHBOARD_NAMESPACES.NOTES,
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
    {
      id: 'start',
      label: () => m['docs.nav.start'](),
      items: DOCS_START_PAGES.map((page) =>
        page === DOCS_HEADS.QUICKSTARTS ? quickstartsItem : pageItem(page),
      ),
    },
    {
      id: 'email',
      label: () => m['docs.nav.email'](),
      items: DOCS_EMAIL_PAGES.map((page) => {
        if (page === DOCS_HEADS.DNS) return dnsItem
        return page === DOCS_BOUNCE_HUB ? bouncesItem : pageItem(page)
      }),
    },
    {
      id: 'integrate',
      label: () => m['docs.nav.integrate'](),
      items: DOCS_INTEGRATE_PAGES.map((page) =>
        page === DOCS_HEADS.MIGRATE ? migrateItem : pageItem(page),
      ),
    },
    {
      id: 'hosting',
      label: () => m['docs.nav.hosting'](),
      items: DOCS_HOSTING_PAGES.map((page) =>
        page === DOCS_HEADS.HOSTING ? hostingItem : pageItem(page),
      ),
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
      items: [DOCS_HEADS.API, ...DOCS_OVERVIEW_PAGES].map(pageItem),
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
  icon: BRAND_ICONS.MCP,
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
        ...(item.items ?? []).map((child) => ({
          to: child.to,
          label: child.label,
          ...(child.aside ? { under: item.to } : {}),
        })),
      ]),
  ),
)

const refKey = (namespace: string): string =>
  `ref${namespace.charAt(0).toUpperCase()}${namespace.slice(1)}`

export const DOCS_LINKS: Record<string, string> = {
  start: APP_PATHS.DOCS,
  ...Object.fromEntries(
    DOCS_NAV_PAGES.filter((page) => page.slug).map((page) => [
      docsTagOf(page.slug),
      docsPagePath(page.slug),
    ]),
  ),
  ...Object.fromEntries(
    DOCS_RESOURCES.map((resource) => [
      refKey(resource.namespace),
      docsResourcePath(resource.id),
    ]),
  ),
  ...Object.fromEntries(
    SITE_TOOLS.map((tool) => [docsTagOf(`${DOCS_TOOL_TAG}${tool.id}`), siteToolPath(tool.id)]),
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
  selfHostingChoose: `${docsPagePath(DOCS_HEADS.HOSTING.slug)}#${DOCS_HOSTING_CHOOSE_SECTION}`,
  selfHostingInstall: `${docsPagePath(DOCS_HEADS.HOSTING.slug)}#${DOCS_HOSTING_INSTALL_SECTION}`,
  cloudflareImport: `${docsPagePath(DOCS_WAY_HEADS.CLOUDFLARE.slug)}#${DOCS_WAY_SECTIONS.SUPPRESSIONS}`,
  amazonSandbox: `${docsPagePath(DOCS_WAY_HEADS.AMAZON_SES.slug)}#${DOCS_WAY_SECTIONS.PRODUCTION}`,
  agentClaude: fillPath(APP_PATHS.AGENT_CLIENT, { client: AGENT_INSTALL_CLAUDE_SECTION }),
  hostingChoice: APP_PATHS.HOSTING_CHOICE,
  postCloudflareEmail: fillPath(APP_PATHS.BLOG_POST, { post: BLOG_SLUGS.CLOUDFLARE_EMAIL }),
  postSesBounces: fillPath(APP_PATHS.BLOG_POST, { post: BLOG_SLUGS.SES_BOUNCES }),
  postSesPricing: fillPath(APP_PATHS.BLOG_POST, { post: BLOG_SLUGS.SES_PRICING }),
  postSesSandbox: fillPath(APP_PATHS.BLOG_POST, { post: BLOG_SLUGS.SES_SANDBOX }),
  reactEmail: APP_PATHS.REACT_EMAIL,
  gallery: APP_PATHS.TEMPLATES,
  privacy: APP_PATHS.PRIVACY,
  support: APP_PATHS.SUPPORT,
}

import { DOCS_CLIENT } from '@/constants/docs'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { docsMethodPath } from '@/constants/docs-nav'
import { HOMEPAGE_SITE_MENUS } from '@/constants/homepage-site'
import { siteCliNoted, siteLanguagesNoted } from '@/constants/site-changelog-npm'
import { homepageCount } from '@/lib/homepage-pricing'
import type {
  HomepageFact,
  HomepageSiteGroup,
  HomepageSiteLink,
  HomepageSiteMenu,
} from '@/types/interfaces/homepage'
import {
  BracketsCurly,
  CheckCircle,
  Equals,
  Robot,
  Stack,
  UserCircle,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_NAME } from '@repo/api/constants/app-config'
import {
  DASHBOARD_CALLS,
  DASHBOARD_EFFECTS,
  DASHBOARD_NAMESPACES,
} from '@repo/api/constants/dashboard-sets'
import type { DashboardDocsMethodSummary } from '@repo/api/types/interfaces/dashboard-docs'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { FeatureTone } from '@repo/ui/types/types/tones'

const methods = (): DashboardDocsMethodSummary[] =>
  DOCS_INDEX.resources.flatMap((resource) => resource.methods)

const tools = (): number => methods().filter((method) => Boolean(method.tool)).length

const commands = (): number => methods().filter((method) => Boolean(method.command)).length

const sdkCalls = (): number => methods().filter((method) => method.sdk).length

export const SITE_FEATURES_MENU: string = 'features'

export const SITE_FEATURES_AI_MENU: string = 'ai'

export const SITE_FEATURES_FACE_MS: number = 3200

export const SITE_FEATURES_CHIP_CLASS: string =
  'text-foreground hover:bg-accent focus-visible:bg-accent rounded-full border px-3 py-1 text-[13px] leading-5 no-underline outline-none transition-hover'

export const SITE_FEATURES_GROUP_CLASS: string =
  'bg-border grid gap-px lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]'

export const SITE_FEATURES_TONES: Record<string, FeatureTone> = {
  'email-api': FEATURE_TONES.BLUE,
  inbound: FEATURE_TONES.BLUE,
  webhooks: FEATURE_TONES.BLUE,
  metrics: FEATURE_TONES.BLUE,
  domains: FEATURE_TONES.BLUE,
  smtp: FEATURE_TONES.BLUE,
  logs: FEATURE_TONES.BLUE,
  templates: FEATURE_TONES.AMBER,
  'api-keys': FEATURE_TONES.AMBER,
  broadcasts: FEATURE_TONES.GREEN,
  audiences: FEATURE_TONES.GREEN,
  suppressions: FEATURE_TONES.GREEN,
  automations: FEATURE_TONES.VIOLET,
  agents: FEATURE_TONES.VIOLET,
  ask: FEATURE_TONES.VIOLET,
  mcp: FEATURE_TONES.VIOLET,
}

export const SITE_FEATURES_GROUP_LINES: Record<string, () => string> = {
  transactional: () => m['site.features.transactionalLine'](),
  marketing: () => m['site.features.marketingLine'](),
  operations: () => m['site.features.operationsLine'](),
}

export const SITE_FEATURES_FACE_METHODS: string[] = [
  `${DASHBOARD_NAMESPACES.EMAILS}.${DASHBOARD_CALLS.SEND}`,
  `${DASHBOARD_NAMESPACES.DOMAINS}.${DASHBOARD_CALLS.VERIFY}`,
  `${DASHBOARD_NAMESPACES.BROADCASTS}.${DASHBOARD_CALLS.SEND}`,
  `${DASHBOARD_NAMESPACES.TEMPLATES}.${DASHBOARD_CALLS.PUBLISH}`,
  `${DASHBOARD_NAMESPACES.LOGS}.${DASHBOARD_CALLS.LIST}`,
  `${DASHBOARD_NAMESPACES.METRICS}.${DASHBOARD_CALLS.GET}`,
]

export const siteFeaturesTone = (id: string): FeatureTone =>
  SITE_FEATURES_TONES[id] ?? FEATURE_TONES.NEUTRAL

export const siteFeaturesMenu = (id: string): HomepageSiteMenu | undefined =>
  HOMEPAGE_SITE_MENUS.find((menu) => menu.id === id)

export const SITE_FEATURES_GROUPS = (): HomepageSiteGroup[] =>
  siteFeaturesMenu(SITE_FEATURES_MENU)?.groups ?? []

export const siteFeaturesAgentPages = (menu: HomepageSiteMenu): HomepageSiteLink[] => [
  ...(menu.overview ? [menu.overview] : []),
  ...menu.cards,
]

export const siteFeaturesClients = (menu: HomepageSiteMenu): HomepageSiteLink[] =>
  menu.groups.flatMap((group) => group.links)

export const siteFeaturesMethodCount = (): number => methods().length

export const siteFeaturesFaced = (): DashboardDocsMethodSummary[] =>
  SITE_FEATURES_FACE_METHODS.flatMap((name) => {
    const found = methods().find((method) => method.name === name)
    return found ? [found] : []
  })

export const siteFeaturesReference = (method: DashboardDocsMethodSummary): string => {
  const resource = DOCS_INDEX.resources.find((entry) => entry.methods.includes(method))
  return resource ? docsMethodPath(resource.id, method.call) : ''
}

export const siteFeaturesFaces = (method: DashboardDocsMethodSummary): PropertyListItem[] => [
  {
    id: 'rest',
    label: m['site.features.faceRest'](),
    value: `${method.verb} ${method.path}`,
    mono: true,
  },
  {
    id: 'sdk',
    label: m['site.features.faceSdk'](),
    value: `${DOCS_CLIENT}.${method.name}()`,
    mono: true,
  },
  { id: 'cli', label: m['site.features.faceCli'](), value: method.command ?? '', mono: true },
  { id: 'mcp', label: m['site.features.faceMcp'](), value: method.tool ?? '', mono: true },
  {
    id: 'assistant',
    label: m['site.features.faceAssistant'](),
    value:
      method.effect === DASHBOARD_EFFECTS.READ
        ? m['site.features.assistantReads']()
        : m['site.features.assistantAsks'](),
  },
  {
    id: 'reference',
    label: m['site.features.faceReference'](),
    value: siteFeaturesReference(method),
    mono: true,
  },
]

export const SITE_FEATURES_FACTS: HomepageFact[] = [
  {
    id: 'methods',
    icon: BracketsCurly,
    title: () => m['site.features.methodsTitle']({ count: homepageCount(methods().length) }),
    line: () => m['site.features.methodsLine'](),
  },
  {
    id: 'resources',
    icon: Stack,
    title: () =>
      m['site.features.resourcesTitle']({ count: homepageCount(DOCS_INDEX.resources.length) }),
    line: () => m['site.features.resourcesLine'](),
  },
  {
    id: 'tools',
    icon: Robot,
    title: () => m['site.features.toolsTitle']({ count: homepageCount(tools()) }),
    line: () => m['site.features.toolsLine'](),
  },
  {
    id: 'events',
    icon: WebhooksLogo,
    title: () =>
      m['site.features.eventsTitle']({ count: homepageCount(DOCS_INDEX.events.length) }),
    line: () => m['site.features.eventsLine'](),
  },
]

export const SITE_FEATURES_SURFACE_HEAD = (): string[] => [
  m['site.features.surfaceHead'](),
  m['site.features.givesHead'](),
  m['site.features.countHead'](),
]

export const SITE_FEATURES_SURFACE_ROWS = (): string[][] => [
  [
    m['site.features.faceRest'](),
    m['site.features.restGives']({ path: API_PATHS.DASHBOARD }),
    m['site.features.restCount']({ count: homepageCount(methods().length) }),
  ],
  [
    m['site.features.faceSdk'](),
    m['site.features.sdkGives'](),
    m['site.features.sdkCount']({ count: homepageCount(sdkCalls()) }),
  ],
  [
    m['site.features.faceCli'](),
    m['site.features.cliGives'](),
    m['site.features.cliCount']({ count: homepageCount(commands()) }),
  ],
  [
    m['site.features.faceMcp'](),
    m['site.features.mcpGives'](),
    m['site.features.mcpCount']({ count: homepageCount(tools()) }),
  ],
  [
    m['site.features.faceAssistant'](),
    m['site.features.assistantGives'](),
    m['site.features.mcpCount']({ count: homepageCount(tools()) }),
  ],
  [
    m['site.features.faceReference'](),
    m['site.features.referenceGives'](),
    m['site.features.referenceCount']({ count: homepageCount(methods().length) }),
  ],
]

export const SITE_FEATURES_RULE_FACTS: HomepageFact[] = [
  {
    id: 'rules',
    icon: Equals,
    title: () => m['site.features.rulesTitle'](),
    line: () => m['site.features.rulesLine'](),
  },
  {
    id: 'examples',
    icon: CheckCircle,
    title: () => m['site.features.examplesTitle'](),
    line: () => m['site.features.examplesLine'](),
  },
  {
    id: 'console',
    icon: UserCircle,
    title: () => m['site.features.consoleTitle'](),
    line: () => m['site.features.consoleLine'](),
  },
]

export const SITE_FEATURES_QUESTIONS = (): FaqEntry[] => [
  { q: m['site.features.allQ'](), a: m['site.features.allA']() },
  { q: m['site.features.consoleQ'](), a: m['site.features.consoleA']() },
  { q: m['site.features.sdkQ'](), a: siteCliNoted(siteLanguagesNoted(m['site.features.sdkA']())) },
  { q: m['site.features.soonQ'](), a: m['site.features.soonA']({ platform: APP_NAME }) },
]

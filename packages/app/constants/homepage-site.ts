import { HOMEPAGE_SIGN_IN_PATH } from '@/constants/homepage'
import { SITE_BUILT_FOR_IDS, SITE_BUILT_FOR_STRIP } from '@/constants/site-built-for'
import { HOMEPAGE_QUICKSTART_LINKS } from '@/constants/homepage-quickstart-links'
import { SITE_MIGRATE_HUB, SITE_MIGRATE_LINKS } from '@/constants/site-migrate-links'
import { SITE_SENDING_WAYS, siteSendingWayNote } from '@/constants/site-sending'
import { SITE_TOOLS_HUB } from '@/constants/site-tools'
import type {
  HomepageFooterMenu,
  HomepageSiteGroupKinds,
  HomepageSiteLink,
  HomepageSiteMenu,
  HomepageSocialLink,
} from '@/types/interfaces/homepage'
import type { SiteBuiltForLink } from '@/types/interfaces/site-built-for'
import type { HomepageIcon } from '@/types/types/homepage'
import {
  AppWindow,
  ArrowUUpLeft,
  BookOpen,
  BracketsCurly,
  ChartLine,
  ChatCircle,
  ClockCounterClockwise,
  Cloud,
  Code,
  CreditCard,
  Flask,
  FlowArrow,
  GitPullRequest,
  Globe,
  HardDrives,
  Info,
  Key,
  Layout,
  Lifebuoy,
  ListMagnifyingGlass,
  Lock,
  Megaphone,
  Newspaper,
  Package,
  PaperPlaneTilt,
  PersonArmsSpread,
  Plugs,
  PresentationChart,
  Prohibit,
  Pulse,
  Receipt,
  Robot,
  RocketLaunch,
  Scales,
  ShieldCheck,
  Signpost,
  Sparkle,
  TerminalWindow,
  Tray,
  TrayArrowDown,
  UsersThree,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import {
  PRODUCT_LINKEDIN_URL,
  PRODUCT_NAME,
  PRODUCT_REPOSITORY_URL,
  PRODUCT_X_URL,
} from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { BRAND_ICONS } from '@repo/ui/constants/brand-icons'
import { STATUS_PAGE_HREF } from '@repo/ui/constants/urls'

export const HOMEPAGE_SITE_GROUP_KINDS: HomepageSiteGroupKinds = {
  ROWS: 'rows',
  NAMES: 'names',
  CARDS: 'cards',
}

export const HOMEPAGE_NAV_TRIGGER_CLASS: string = 'max-xl:px-2'

export const HOMEPAGE_NAV_NAME_CLASS: string =
  'text-foreground flex items-center gap-2 px-4 py-1.5 text-[13px] font-medium leading-5 no-underline transition-hover'

export const HOMEPAGE_NAV_STRIP_CLASS: string = 'flex min-h-11 items-center gap-1 border-t pl-4 pr-2'

export const HOMEPAGE_NAV_STRIP_NAME_CLASS: string =
  'text-foreground flex items-center gap-2 px-2.5 py-1.5 text-[13px] font-medium leading-5 no-underline transition-hover'

export const HOMEPAGE_NAV_CARD_CLASS: string =
  'group/card flex h-full w-full flex-col no-underline transition-hover'

export const HOMEPAGE_NAV_CARD_FIELD_CLASS: string =
  'text-tone pointer-events-none absolute inset-x-0 bottom-0 h-28'

export const HOMEPAGE_NAV_CARD_COLUMN_CLASS: string = 'w-[14.5rem] flex-none'

export const HOMEPAGE_NAV_GROUP_TITLE_CLASS: string =
  'text-muted-foreground flex min-h-9 items-center border-b px-4'

export const HOMEPAGE_NAV_STAMP_CLASS: string =
  'bg-card text-muted-foreground group-hover/card:text-foreground flex h-6 items-center rounded-[5px] border px-1.5 text-xs transition-hover'

export const HOMEPAGE_MOBILE_APART_CLASS: string = 'mx-2 mt-1 border-t pt-1 [&_ul]:-mx-2'

export const HOMEPAGE_MOBILE_TITLE_CLASS: string = 'text-muted-foreground px-2 pb-1.5 pt-2'

export const HOMEPAGE_MOBILE_ROWS_CLASS: string = 'grid gap-0.5 pb-3'

export const HOMEPAGE_MOBILE_NAMES_CLASS: string = 'grid grid-cols-2 gap-0.5 pb-3'

export const HOMEPAGE_MOBILE_NAME_CLASS: string =
  'text-foreground focus-visible:ring-ring flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm no-underline outline-none transition-hover focus-visible:ring-2'

export const HOMEPAGE_MOBILE_LINK_CLASS: string =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring block rounded-lg px-2 py-2 text-sm no-underline outline-none transition-hover focus-visible:ring-2'

const feature = (slug: string): string => fillPath(APP_PATHS.FEATURE, { feature: slug })

const topic = (slug: string): string => fillPath(APP_PATHS.DOCS_TOPIC, { topic: slug })

const agentLede = (name: string): string => m['homepage.pages.clientAgentLede']({ client: name })

const builderLede = (name: string): string =>
  m['homepage.pages.clientBuilderLede']({ client: name })

const client = (
  slug: string,
  name: string,
  icon: HomepageIcon,
  lede: (name: string) => string,
  mark: string = slug,
): HomepageSiteLink => ({
  id: slug,
  title: () => name,
  lede: () => lede(name),
  icon,
  mark,
  to: fillPath(APP_PATHS.AGENT_CLIENT, { client: slug }),
})

const HOMEPAGE_LINK_SOURCE: HomepageSiteLink = {
  id: 'source',
  title: () => m['homepage.menu.sourceTitle'](),
  lede: () => m['homepage.menu.sourceLede'](),
  menuLine: () => m['homepage.menu.sourceLine'](),
  icon: BRAND_ICONS.GITHUB,
  href: PRODUCT_REPOSITORY_URL,
  stars: true,
}

const HOMEPAGE_LINK_SELF_HOST: HomepageSiteLink = {
  id: 'self-host',
  title: () => m['homepage.pages.selfHostTitle'](),
  lede: () => m['homepage.pages.selfHostLede'](),
  menuLine: () => m['homepage.menu.selfHostLine'](),
  icon: HardDrives,
  to: APP_PATHS.SELF_HOST,
}

const HOMEPAGE_LINK_CLOUD: HomepageSiteLink = {
  id: 'cloud',
  title: () => m['homepage.pages.cloudTitle'](),
  lede: () => m['homepage.pages.cloudLede'](),
  icon: Cloud,
  href: HOMEPAGE_SIGN_IN_PATH,
  sameTab: true,
}

const HOMEPAGE_LINK_HOSTING_CHOICE: HomepageSiteLink = {
  id: 'hosting-choice',
  title: () => m['homepage.pages.hostingChoiceTitle'](),
  lede: () => m['homepage.pages.hostingChoiceLede'](),
  menuLine: () => m['homepage.menu.hostingChoiceLine'](),
  icon: Signpost,
  to: APP_PATHS.HOSTING_CHOICE,
}

const HOMEPAGE_LINK_DOCS: HomepageSiteLink = {
  id: 'docs',
  title: () => m['homepage.pages.docsTitle'](),
  lede: () => m['homepage.pages.docsLede'](),
  menuLine: () => m['homepage.menu.docsLine'](),
  icon: RocketLaunch,
  to: APP_PATHS.DOCS,
}

const HOMEPAGE_LINK_MCP: HomepageSiteLink = {
  id: 'mcp',
  title: () => m['homepage.pages.docsMcpTitle'](),
  lede: () => m['homepage.pages.docsMcpLede'](),
  menuLine: () => m['homepage.menu.docsMcpLine'](),
  icon: BRAND_ICONS.MCP,
  to: topic('mcp'),
}

const HOMEPAGE_LINK_DEVELOPERS: SiteBuiltForLink = {
  id: SITE_BUILT_FOR_IDS.DEVELOPERS,
  title: () => m['homepage.pages.developersTitle'](),
  lede: () => m['homepage.pages.developersLede'](),
  icon: Code,
  to: APP_PATHS.DEVELOPERS,
}

const HOMEPAGE_LINK_AGENTS: SiteBuiltForLink = {
  id: SITE_BUILT_FOR_IDS.AGENTS,
  title: () => m['homepage.pages.agentsTitle'](),
  lede: () => m['homepage.pages.agentsLede'](),
  icon: Robot,
  to: APP_PATHS.AGENTS,
}

const HOMEPAGE_LINK_MARKETING: SiteBuiltForLink = {
  id: SITE_BUILT_FOR_IDS.MARKETING,
  title: () => m['homepage.pages.marketingTitle'](),
  lede: () => m['homepage.pages.marketingLede'](),
  icon: PresentationChart,
  to: APP_PATHS.MARKETING,
}

const HOMEPAGE_LINK_TRANSACTIONAL: SiteBuiltForLink = {
  id: SITE_BUILT_FOR_IDS.TRANSACTIONAL,
  title: () => m['homepage.pages.transactionalTitle'](),
  lede: () => m['homepage.pages.transactionalLede'](),
  icon: Receipt,
  to: APP_PATHS.TRANSACTIONAL,
}

export const HOMEPAGE_BUILT_FOR_LINKS: SiteBuiltForLink[] = [
  HOMEPAGE_LINK_DEVELOPERS,
  HOMEPAGE_LINK_AGENTS,
  HOMEPAGE_LINK_MARKETING,
  HOMEPAGE_LINK_TRANSACTIONAL,
]

export const HOMEPAGE_PROVIDER_LINKS: HomepageSiteLink[] = SITE_SENDING_WAYS.map((way) => ({
  id: way.id,
  title: way.name,
  lede: way.lede,
  menuLine: way.menuLine,
  icon: way.icon,
  to: way.to ?? APP_PATHS.SELF_HOST,
  note: siteSendingWayNote(way),
}))

export const HOMEPAGE_PROVIDER_SETUP_LINKS: HomepageSiteLink[] = SITE_SENDING_WAYS.flatMap(
  (way, index) =>
    way.setup
      ? [
          {
            id: `${way.id}-setup`,
            title: () => m['homepage.pages.setupTitle']({ name: way.name() }),
            lede: way.setupLede,
            icon: way.icon,
            to: way.setup,
            parent: HOMEPAGE_PROVIDER_LINKS[index],
          },
        ]
      : [],
)

export const HOMEPAGE_AGENT_LINKS: HomepageSiteLink[] = [
  client('claude', 'Claude', Robot, agentLede),
  { ...client('chatgpt', 'ChatGPT', Robot, agentLede), mark: undefined },
  client('claude-code', 'Claude Code', Robot, agentLede),
  client('cursor', 'Grok Build', Robot, agentLede, 'grok-build'),
  client('codex', 'Codex', Robot, agentLede),
  client('github-copilot', 'GitHub Copilot', Robot, agentLede),
  client('gemini-cli', 'Gemini CLI', Robot, agentLede),
]

export const HOMEPAGE_BUILDER_LINKS: HomepageSiteLink[] = [
  client('v0', 'v0', AppWindow, builderLede),
  client('bolt', 'Bolt', AppWindow, builderLede),
  client('lovable', 'Lovable', AppWindow, builderLede),
  client('replit', 'Replit', AppWindow, builderLede),
]

export const HOMEPAGE_SITE_MENUS: HomepageSiteMenu[] = [
  {
    id: 'features',
    label: () => m['homepage.menu.features'](),
    overview: {
      id: 'features',
      title: () => m['homepage.pages.featuresTitle'](),
      lede: () => m['homepage.pages.featuresLede'](),
      to: APP_PATHS.FEATURES,
    },
    nudge: 0,
    panelClassName: 'w-[47rem]',
    groups: [
      {
        id: 'transactional',
        title: () => m['homepage.menu.transactional'](),
        links: [
          {
            id: 'email-api',
            title: () => m['homepage.pages.emailApiTitle'](),
            lede: () => m['homepage.pages.emailApiLede'](),
            menuLine: () => m['homepage.menu.emailApiLine'](),
            icon: PaperPlaneTilt,
            to: feature('email-api'),
          },
          {
            id: 'templates',
            title: () => m['homepage.pages.templatesTitle'](),
            lede: () => m['homepage.pages.templatesLede'](),
            menuLine: () => m['homepage.menu.templatesLine'](),
            icon: Layout,
            to: feature('templates'),
          },
          {
            id: 'inbound',
            title: () => m['homepage.pages.inboundTitle'](),
            lede: () => m['homepage.pages.inboundLede'](),
            menuLine: () => m['homepage.menu.inboundLine'](),
            icon: TrayArrowDown,
            to: feature('inbound'),
          },
          {
            id: 'inboxes',
            title: () => m['homepage.pages.inboxesTitle'](),
            lede: () => m['homepage.pages.inboxesLede'](),
            menuLine: () => m['homepage.menu.inboxesLine'](),
            icon: Tray,
            to: feature('inboxes'),
          },
          {
            id: 'webhooks',
            title: () => m['homepage.pages.webhooksTitle'](),
            lede: () => m['homepage.pages.webhooksLede'](),
            menuLine: () => m['homepage.menu.webhooksLine'](),
            icon: WebhooksLogo,
            to: feature('webhooks'),
          },
          {
            id: 'smtp',
            title: () => m['homepage.pages.smtpTitle'](),
            lede: () => m['homepage.pages.smtpLede'](),
            menuLine: () => m['homepage.menu.smtpLine'](),
            icon: Plugs,
            to: feature('smtp'),
          },
        ],
      },
      {
        id: 'marketing',
        title: () => m['homepage.menu.marketing'](),
        links: [
          {
            id: 'broadcasts',
            title: () => m['homepage.pages.broadcastsTitle'](),
            lede: () => m['homepage.pages.broadcastsLede'](),
            menuLine: () => m['homepage.menu.broadcastsLine'](),
            icon: Megaphone,
            to: feature('broadcasts'),
          },
          {
            id: 'audiences',
            title: () => m['homepage.pages.audiencesTitle'](),
            lede: () => m['homepage.pages.audiencesLede'](),
            menuLine: () => m['homepage.menu.audiencesLine'](),
            icon: UsersThree,
            to: feature('audiences'),
          },
          {
            id: 'automations',
            title: () => m['homepage.pages.automationsTitle'](),
            lede: () => m['homepage.pages.automationsLede'](),
            menuLine: () => m['homepage.menu.automationsLine'](),
            icon: FlowArrow,
            to: feature('automations'),
          },
          {
            id: 'suppressions',
            title: () => m['homepage.pages.suppressionsTitle'](),
            lede: () => m['homepage.pages.suppressionsLede'](),
            menuLine: () => m['homepage.menu.suppressionsLine'](),
            icon: Prohibit,
            to: feature('suppressions'),
          },
        ],
      },
      {
        id: 'operations',
        title: () => m['homepage.menu.operations'](),
        links: [
          {
            id: 'domains',
            title: () => m['homepage.pages.domainsTitle'](),
            lede: () => m['homepage.pages.domainsLede'](),
            menuLine: () => m['homepage.menu.domainsLine'](),
            icon: Globe,
            to: feature('domains'),
          },
          {
            id: 'api-keys',
            title: () => m['homepage.pages.apiKeysTitle'](),
            lede: () => m['homepage.pages.apiKeysLede'](),
            icon: Key,
            to: feature('api-keys'),
          },
          {
            id: 'metrics',
            title: () => m['homepage.pages.metricsTitle'](),
            lede: () => m['homepage.pages.metricsLede'](),
            menuLine: () => m['homepage.menu.metricsLine'](),
            icon: ChartLine,
            to: feature('metrics'),
          },
          {
            id: 'logs',
            title: () => m['homepage.pages.logsTitle'](),
            lede: () => m['homepage.pages.logsLede'](),
            menuLine: () => m['homepage.menu.logsLine'](),
            icon: ListMagnifyingGlass,
            to: feature('logs'),
          },
          {
            id: 'command-line',
            title: () => m['homepage.pages.commandLineTitle'](),
            lede: () => m['homepage.pages.commandLineLede'](),
            menuLine: () => m['homepage.menu.commandLineLine'](),
            icon: TerminalWindow,
            to: feature('cli'),
          },
        ],
      },
    ],
    cards: [],
    strip: {
      id: SITE_BUILT_FOR_STRIP,
      title: () => m['homepage.menu.builtFor'](),
      links: HOMEPAGE_BUILT_FOR_LINKS,
    },
  },
  {
    id: 'self-host',
    label: () => m['homepage.menu.selfHost'](),
    overview: HOMEPAGE_LINK_SELF_HOST,
    nudge: 1,
    panelClassName: 'w-[36rem]',
    apart: true,
    groups: [
      {
        id: 'cloud',
        title: () => m['homepage.menu.cloud'](),
        kind: HOMEPAGE_SITE_GROUP_KINDS.CARDS,
        className: HOMEPAGE_NAV_CARD_COLUMN_CLASS,
        links: [HOMEPAGE_LINK_CLOUD],
      },
      {
        id: 'run',
        title: () => m['homepage.menu.run'](),
        links: HOMEPAGE_PROVIDER_LINKS,
      },
    ],
    cards: [],
    strip: {
      id: 'self-host',
      links: [HOMEPAGE_LINK_SELF_HOST, HOMEPAGE_LINK_HOSTING_CHOICE, HOMEPAGE_LINK_SOURCE],
    },
    under: HOMEPAGE_PROVIDER_SETUP_LINKS,
  },
  {
    id: 'ai',
    label: () => m['homepage.menu.ai'](),
    overview: HOMEPAGE_LINK_AGENTS,
    nudge: 4,
    panelClassName: 'w-[38rem]',
    groups: [
      {
        id: 'agents',
        title: () => m['homepage.menu.agents'](),
        kind: HOMEPAGE_SITE_GROUP_KINDS.NAMES,
        links: HOMEPAGE_AGENT_LINKS,
      },
      {
        id: 'builders',
        title: () => m['homepage.menu.builders'](),
        kind: HOMEPAGE_SITE_GROUP_KINDS.NAMES,
        links: HOMEPAGE_BUILDER_LINKS,
      },
    ],
    cards: [
      HOMEPAGE_LINK_MCP,
      {
        id: 'ask',
        title: () => m['homepage.pages.askTitle'](),
        lede: () => m['homepage.pages.askLede'](),
        menuLine: () => m['homepage.menu.askLine'](),
        icon: Sparkle,
        to: feature('ask-anything'),
      },
    ],
  },
  {
    id: 'docs',
    label: () => m['homepage.menu.docs'](),
    overview: HOMEPAGE_LINK_DOCS,
    nudge: 0,
    panelClassName: 'w-[48rem]',
    groups: [
      {
        id: 'guides',
        title: () => m['homepage.menu.guides'](),
        links: [
          HOMEPAGE_LINK_DOCS,
          {
            id: 'webhook-guide',
            title: () => m['homepage.pages.docsWebhooksTitle'](),
            lede: () => m['homepage.pages.docsWebhooksLede'](),
            menuLine: () => m['homepage.menu.docsWebhooksLine'](),
            icon: WebhooksLogo,
            to: topic('webhooks'),
          },
          {
            id: 'sandbox',
            title: () => m['homepage.pages.docsSandboxTitle'](),
            lede: () => m['homepage.pages.docsSandboxLede'](),
            menuLine: () => m['homepage.menu.docsSandboxLine'](),
            icon: Flask,
            to: topic('sandbox'),
          },
          {
            id: 'template-gallery',
            title: () => m['homepage.pages.templateGalleryTitle'](),
            lede: () => m['homepage.pages.templateGalleryLede'](),
            menuLine: () => m['homepage.menu.templateGalleryLine'](),
            icon: Layout,
            to: APP_PATHS.TEMPLATES,
          },
          {
            id: 'react-email',
            title: () => m['homepage.pages.reactEmailTitle'](),
            lede: () => m['homepage.pages.reactEmailLede'](),
            menuLine: () => m['homepage.menu.reactEmailLine'](),
            icon: BRAND_ICONS.REACT_EMAIL,
            to: APP_PATHS.REACT_EMAIL,
          },
          SITE_TOOLS_HUB,
          {
            id: 'changelog',
            title: () => m['homepage.pages.changelogTitle'](),
            lede: () => m['homepage.pages.changelogLede'](),
            menuLine: () => m['homepage.menu.changelogLine'](),
            icon: ClockCounterClockwise,
            to: APP_PATHS.CHANGELOG,
          },
        ],
      },
      {
        id: 'reference',
        title: () => m['homepage.menu.reference'](),
        links: [
          {
            id: 'api',
            title: () => m['homepage.pages.docsApiTitle'](),
            lede: () => m['homepage.pages.docsApiLede'](),
            menuLine: () => m['homepage.menu.docsApiLine'](),
            icon: BracketsCurly,
            to: topic('api'),
          },
          {
            id: 'sdk',
            title: () => m['homepage.pages.docsSdkTitle'](),
            lede: () => m['homepage.pages.docsSdkLede'](),
            menuLine: () => m['homepage.menu.docsSdkLine'](),
            icon: Package,
            to: topic('sdk'),
          },
          {
            id: 'cli',
            title: () => m['homepage.pages.docsCliTitle'](),
            lede: () => m['homepage.pages.docsCliLede'](),
            menuLine: () => m['homepage.menu.docsCliLine'](),
            icon: TerminalWindow,
            to: topic('cli'),
          },
          HOMEPAGE_LINK_MCP,
        ],
      },
      {
        id: 'quickstarts',
        title: () => m['homepage.menu.quickstarts'](),
        kind: HOMEPAGE_SITE_GROUP_KINDS.NAMES,
        className: 'w-[15.5rem] flex-none',
        listClassName: 'grid-flow-col grid-cols-[auto_auto] grid-rows-10',
        links: HOMEPAGE_QUICKSTART_LINKS,
      },
    ],
    cards: [],
  },
  {
    id: 'company',
    label: () => m['homepage.menu.company'](),
    nudge: 5,
    panelClassName: 'w-[34rem]',
    groups: [
      {
        id: 'company',
        links: [
          {
            id: 'about',
            title: () => m['homepage.pages.aboutTitle'](),
            lede: () => m['homepage.pages.aboutLede'](),
            icon: Info,
            to: APP_PATHS.ABOUT,
          },
          {
            id: 'blog',
            title: () => m['homepage.pages.blogTitle'](),
            lede: () => m['homepage.pages.blogLede'](),
            menuLine: () => m['homepage.menu.blogLine'](),
            icon: Newspaper,
            to: APP_PATHS.BLOG,
          },
          {
            id: 'contact',
            title: () => m['homepage.pages.contactTitle'](),
            lede: () => m['homepage.pages.contactLede'](),
            icon: ChatCircle,
            to: APP_PATHS.CONTACT,
          },
          {
            id: 'security',
            title: () => m['homepage.pages.securityTitle'](),
            lede: () => m['homepage.pages.securityLede'](),
            icon: ShieldCheck,
            to: APP_PATHS.SECURITY,
          },
          {
            id: 'contribute',
            title: () => m['homepage.pages.contributeTitle'](),
            lede: () => m['homepage.pages.contributeLede'](),
            icon: GitPullRequest,
            to: APP_PATHS.CONTRIBUTE,
          },
        ],
      },
    ],
    cards: [HOMEPAGE_LINK_SOURCE],
  },
  {
    id: 'help',
    label: () => m['homepage.menu.help'](),
    nudge: 4,
    panelClassName: 'w-[42rem]',
    groups: [
      {
        id: 'help',
        links: [
          {
            id: 'support',
            title: () => m['homepage.pages.supportTitle'](),
            lede: () => m['homepage.pages.supportLede'](),
            icon: Lifebuoy,
            to: APP_PATHS.SUPPORT,
          },
          {
            id: 'status',
            title: () => m['homepage.pages.statusTitle'](),
            lede: () => m['homepage.pages.statusLede'](),
            menuLine: () => m['homepage.menu.statusLine'](),
            icon: Pulse,
            href: STATUS_PAGE_HREF,
            status: true,
          },
          {
            id: 'dns-guides',
            title: () => m['homepage.pages.docsDnsTitle'](),
            lede: () => m['homepage.pages.docsDnsLede'](),
            menuLine: () => m['homepage.menu.docsDnsLine'](),
            icon: Globe,
            to: topic('dns'),
          },
          {
            id: 'bounce-codes',
            title: () => m['homepage.pages.docsBouncesTitle'](),
            lede: () => m['homepage.pages.docsBouncesLede'](),
            menuLine: () => m['homepage.menu.docsBouncesLine'](),
            icon: ArrowUUpLeft,
            to: topic('bounce-codes'),
          },
          SITE_MIGRATE_HUB,
        ],
      },
      {
        id: 'migrate',
        title: () => m['homepage.menu.migrateFrom'](),
        kind: HOMEPAGE_SITE_GROUP_KINDS.NAMES,
        className: 'w-40 flex-none',
        links: SITE_MIGRATE_LINKS,
      },
    ],
    cards: [
      {
        id: 'docs',
        title: () => m['homepage.menu.docs'](),
        lede: () => m['homepage.pages.docsLede'](),
        menuLine: () => m['homepage.menu.docsLine'](),
        icon: BookOpen,
        to: APP_PATHS.DOCS,
      },
    ],
  },
]

export const HOMEPAGE_LINK_PRICING: HomepageSiteLink = {
  id: 'pricing',
  title: () => m['homepage.pages.pricingTitle'](),
  lede: () => m['homepage.pages.pricingLede'](),
  icon: CreditCard,
  to: APP_PATHS.PRICING,
}

export const HOMEPAGE_LEGAL_LINKS: HomepageSiteLink[] = [
  {
    id: 'terms',
    title: () => m['homepage.pages.termsTitle'](),
    lede: () => m['homepage.pages.termsLede'](),
    icon: Scales,
    to: APP_PATHS.TERMS,
  },
  {
    id: 'privacy',
    title: () => m['homepage.pages.privacyTitle'](),
    lede: () => m['homepage.pages.privacyLede'](),
    icon: Lock,
    to: APP_PATHS.PRIVACY,
  },
  {
    id: 'accessibility',
    title: () => m['homepage.pages.accessibilityTitle'](),
    lede: () => m['homepage.pages.accessibilityLede'](),
    icon: PersonArmsSpread,
    to: APP_PATHS.ACCESSIBILITY,
  },
]

export const HOMEPAGE_SOCIAL_LINKS: HomepageSocialLink[] = [
  {
    id: 'x',
    label: () => m['homepage.social.x']({ product: PRODUCT_NAME }),
    href: PRODUCT_X_URL,
    icon: BRAND_ICONS.X,
  },
  {
    id: 'linkedin',
    label: () => m['homepage.social.linkedin']({ product: PRODUCT_NAME }),
    href: PRODUCT_LINKEDIN_URL,
    icon: BRAND_ICONS.LINKEDIN,
  },
]

export const HOMEPAGE_SITE_PAGES: HomepageSiteLink[] = [HOMEPAGE_LINK_PRICING, ...HOMEPAGE_LEGAL_LINKS]

export const HOMEPAGE_NAV_PRICING_AFTER: string = 'features'

export const HOMEPAGE_FOOTER_LEGAL: HomepageFooterMenu = {
  id: 'legal',
  label: () => m['homepage.menu.legal'](),
  links: HOMEPAGE_LEGAL_LINKS,
}

export const HOMEPAGE_FOOTER_MIGRATE: HomepageFooterMenu = {
  id: 'migrate',
  label: () => m['homepage.menu.migrateFrom'](),
  names: true,
  links: SITE_MIGRATE_LINKS,
}

export const HOMEPAGE_FOOTER_SENDING: HomepageFooterMenu = {
  id: 'self-host-with',
  label: () => m['homepage.menu.selfHostWith'](),
  links: HOMEPAGE_PROVIDER_LINKS,
}

export const HOMEPAGE_FOOTER_FIRST: Record<string, HomepageSiteLink[]> = {
  company: [HOMEPAGE_LINK_PRICING, HOMEPAGE_LINK_CLOUD],
}

export const HOMEPAGE_FOOTER_CELLS: string[][][] = [
  [['features']],
  [['ai', HOMEPAGE_FOOTER_MIGRATE.id]],
  [['docs'], ['help', HOMEPAGE_FOOTER_LEGAL.id]],
  [['company'], ['self-host', HOMEPAGE_FOOTER_SENDING.id]],
]

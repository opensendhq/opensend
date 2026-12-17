import { HOMEPAGE_SIGN_IN_PATH } from '@/constants/homepage'
import { SITE_BUILT_FOR_IDS, SITE_BUILT_FOR_STRIP } from '@/constants/site-built-for'
import { SITE_SENDING_WAYS, siteSendingWayOut } from '@/constants/site-sending'
import type {
  HomepageSiteGroupKinds,
  HomepageSiteLink,
  HomepageSiteMenu,
  HomepageSocialLink,
} from '@/types/interfaces/homepage'
import type { SiteBuiltForLink } from '@/types/interfaces/site-built-for'
import type { HomepageIcon } from '@/types/types/homepage'
import {
  AppWindow,
  Atom,
  ArrowsLeftRight,
  BookOpen,
  BracketsCurly,
  ChartLine,
  ChatCircle,
  ClockCounterClockwise,
  Cloud,
  Code,
  Flask,
  CreditCard,
  FlowArrow,
  GithubLogo,
  GitPullRequest,
  Globe,
  HardDrives,
  Info,
  Key,
  Layout,
  Lifebuoy,
  LinkedinLogo,
  ListMagnifyingGlass,
  Lock,
  Megaphone,
  Newspaper,
  Package,
  PaperPlaneTilt,
  PersonArmsSpread,
  Plugs,
  PlugsConnected,
  PresentationChart,
  Prohibit,
  Pulse,
  Robot,
  RocketLaunch,
  Scales,
  ShieldCheck,
  Signpost,
  Sparkle,
  TerminalWindow,
  TrayArrowDown,
  UsersThree,
  WebhooksLogo,
  XLogo,
} from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { fillPath } from '@repo/api/constants/paths'
import {
  PRODUCT_LINKEDIN_URL,
  PRODUCT_NAME,
  PRODUCT_REPOSITORY_URL,
  PRODUCT_X_URL,
} from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { STATUS_PAGE_HREF } from '@repo/ui/constants/urls'

export const HOMEPAGE_SITE_GROUP_KINDS: HomepageSiteGroupKinds = {
  ROWS: 'rows',
  NAMES: 'names',
}

export const HOMEPAGE_NAV_NAME_CLASS: string =
  'text-foreground flex items-center gap-2 px-4 py-1.5 text-[13px] font-medium leading-5 no-underline transition-hover'

export const HOMEPAGE_NAV_STRIP_CLASS: string = 'flex min-h-11 items-center gap-1 border-t pl-4 pr-2'

export const HOMEPAGE_NAV_STRIP_NAME_CLASS: string =
  'text-foreground flex items-center gap-2 px-2.5 py-1.5 text-[13px] font-medium leading-5 no-underline transition-hover'

export const HOMEPAGE_NAV_CARD_CLASS: string =
  'group/card flex h-full w-full flex-col no-underline transition-hover'

export const HOMEPAGE_NAV_GROUP_TITLE_CLASS: string =
  'text-muted-foreground flex min-h-9 items-center border-b px-4'

export const HOMEPAGE_NAV_STAMP_CLASS: string =
  'bg-card text-muted-foreground group-hover/card:text-foreground flex h-6 items-center rounded-[5px] border px-1.5 text-xs transition-hover'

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
  icon: GithubLogo,
  href: PRODUCT_REPOSITORY_URL,
  stars: true,
}

const HOMEPAGE_LINK_SELF_HOST: HomepageSiteLink = {
  id: 'self-host',
  title: () => m['homepage.pages.selfHostTitle'](),
  lede: () => m['homepage.pages.selfHostLede'](),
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
  icon: Signpost,
  to: APP_PATHS.HOSTING_CHOICE,
}

const HOMEPAGE_LINK_DOCS: HomepageSiteLink = {
  id: 'docs',
  title: () => m['homepage.pages.docsTitle'](),
  lede: () => m['homepage.pages.docsLede'](),
  icon: RocketLaunch,
  to: APP_PATHS.DOCS,
}

const HOMEPAGE_LINK_MCP: HomepageSiteLink = {
  id: 'mcp',
  title: () => m['homepage.pages.docsMcpTitle'](),
  lede: () => m['homepage.pages.docsMcpLede'](),
  icon: PlugsConnected,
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

export const HOMEPAGE_BUILT_FOR_LINKS: SiteBuiltForLink[] = [
  HOMEPAGE_LINK_DEVELOPERS,
  HOMEPAGE_LINK_AGENTS,
  HOMEPAGE_LINK_MARKETING,
]

export const HOMEPAGE_PROVIDER_LINKS: HomepageSiteLink[] = SITE_SENDING_WAYS.map((way) => ({
  id: way.id,
  title: way.name,
  lede: way.lede,
  icon: way.icon,
  to: way.to ?? APP_PATHS.SELF_HOST,
  soon: !siteSendingWayOut(way),
}))

export const HOMEPAGE_AGENT_LINKS: HomepageSiteLink[] = [
  client('claude', 'Claude', Robot, agentLede),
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
            icon: PaperPlaneTilt,
            to: feature('email-api'),
          },
          {
            id: 'templates',
            title: () => m['homepage.pages.templatesTitle'](),
            lede: () => m['homepage.pages.templatesLede'](),
            icon: Layout,
            to: feature('templates'),
          },
          {
            id: 'inbound',
            title: () => m['homepage.pages.inboundTitle'](),
            lede: () => m['homepage.pages.inboundLede'](),
            icon: TrayArrowDown,
            to: feature('inbound'),
          },
          {
            id: 'webhooks',
            title: () => m['homepage.pages.webhooksTitle'](),
            lede: () => m['homepage.pages.webhooksLede'](),
            icon: WebhooksLogo,
            to: feature('webhooks'),
          },
          {
            id: 'smtp',
            title: () => m['homepage.pages.smtpTitle'](),
            lede: () => m['homepage.pages.smtpLede'](),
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
            icon: Megaphone,
            to: feature('broadcasts'),
          },
          {
            id: 'audiences',
            title: () => m['homepage.pages.audiencesTitle'](),
            lede: () => m['homepage.pages.audiencesLede'](),
            icon: UsersThree,
            to: feature('audiences'),
          },
          {
            id: 'automations',
            title: () => m['homepage.pages.automationsTitle'](),
            lede: () => m['homepage.pages.automationsLede'](),
            icon: FlowArrow,
            to: feature('automations'),
          },
          {
            id: 'suppressions',
            title: () => m['homepage.pages.suppressionsTitle'](),
            lede: () => m['homepage.pages.suppressionsLede'](),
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
            icon: ChartLine,
            to: feature('metrics'),
          },
          {
            id: 'logs',
            title: () => m['homepage.pages.logsTitle'](),
            lede: () => m['homepage.pages.logsLede'](),
            icon: ListMagnifyingGlass,
            to: feature('logs'),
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
    lede: () =>
      m['homepage.menu.selfHostNoteOut']({ platform: APP_NAME, openEmail: OPEN_EMAIL_NAME }),
    nudge: 1,
    panelClassName: 'w-[47rem]',
    groups: [
      {
        id: 'cloud',
        title: () => m['homepage.menu.cloud'](),
        links: [HOMEPAGE_LINK_CLOUD, HOMEPAGE_LINK_HOSTING_CHOICE],
      },
      {
        id: 'run',
        title: () => m['homepage.menu.run'](),
        links: [HOMEPAGE_LINK_SELF_HOST, HOMEPAGE_LINK_SOURCE],
      },
      {
        id: 'works-on',
        title: () => m['homepage.menu.worksOn'](),
        links: HOMEPAGE_PROVIDER_LINKS,
      },
    ],
    cards: [],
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
        icon: Sparkle,
        to: feature('ask-anything'),
      },
    ],
  },
  {
    id: 'docs',
    label: () => m['homepage.menu.docs'](),
    overview: HOMEPAGE_LINK_DOCS,
    nudge: 4,
    panelClassName: 'w-[38rem]',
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
            icon: WebhooksLogo,
            to: topic('webhooks'),
          },
          {
            id: 'sandbox',
            title: () => m['homepage.pages.docsSandboxTitle'](),
            lede: () => m['homepage.pages.docsSandboxLede'](),
            icon: Flask,
            to: topic('sandbox'),
          },
          {
            id: 'template-gallery',
            title: () => m['homepage.pages.templateGalleryTitle'](),
            lede: () => m['homepage.pages.templateGalleryLede'](),
            icon: Layout,
            to: APP_PATHS.TEMPLATES,
          },
          {
            id: 'react-email',
            title: () => m['homepage.pages.reactEmailTitle'](),
            lede: () => m['homepage.pages.reactEmailLede'](),
            icon: Atom,
            to: APP_PATHS.REACT_EMAIL,
          },
          {
            id: 'changelog',
            title: () => m['homepage.pages.changelogTitle'](),
            lede: () => m['homepage.pages.changelogLede'](),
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
            icon: BracketsCurly,
            to: topic('api'),
          },
          {
            id: 'sdk',
            title: () => m['homepage.pages.docsSdkTitle'](),
            lede: () => m['homepage.pages.docsSdkLede'](),
            icon: Package,
            to: topic('sdk'),
          },
          {
            id: 'cli',
            title: () => m['homepage.pages.docsCliTitle'](),
            lede: () => m['homepage.pages.docsCliLede'](),
            icon: TerminalWindow,
            to: topic('cli'),
          },
          HOMEPAGE_LINK_MCP,
        ],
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
    nudge: 6,
    panelClassName: 'w-[34rem]',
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
            icon: Pulse,
            href: STATUS_PAGE_HREF,
          },
          {
            id: 'migrate',
            title: () => m['homepage.pages.migrateTitle'](),
            lede: () => m['homepage.pages.migrateLede'](),
            icon: ArrowsLeftRight,
            to: fillPath(APP_PATHS.MIGRATE_PROVIDER, { provider: 'resend' }),
          },
        ],
      },
    ],
    cards: [
      {
        id: 'docs',
        title: () => m['homepage.menu.docs'](),
        lede: () => m['homepage.pages.docsLede'](),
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
    icon: XLogo,
  },
  {
    id: 'linkedin',
    label: () => m['homepage.social.linkedin']({ product: PRODUCT_NAME }),
    href: PRODUCT_LINKEDIN_URL,
    icon: LinkedinLogo,
  },
]

export const HOMEPAGE_SITE_PAGES: HomepageSiteLink[] = [HOMEPAGE_LINK_PRICING, ...HOMEPAGE_LEGAL_LINKS]

export const HOMEPAGE_NAV_PRICING_AFTER: string = 'features'

export const HOMEPAGE_FOOTER_CELLS: string[][] = [
  ['features'],
  ['ai'],
  ['docs', 'help'],
  ['company', 'self-host'],
]

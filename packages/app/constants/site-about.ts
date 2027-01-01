import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import { docsPagePath } from '@/constants/docs-nav'
import { SITE_ASK_PATH } from '@/constants/site-ask'
import { siteServices } from '@/constants/site-services'
import { namedApart, PRODUCT_NAMESAKE } from '@/constants/product-namesake'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteSignpost } from '@/types/interfaces/site-signposts'
import {
  BracketsCurly,
  Browser,
  CreditCard,
  Equals,
  FlowArrow,
  GitBranch,
  Key,
  ListChecks,
  LockKey,
  Plugs,
  Robot,
  Sparkle,
  Stack,
  UsersThree,
  WarningCircle,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { APP_NAME, APP_SLUG } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import {
  PRODUCT_NAME,
  PRODUCT_REPOSITORY_NAME,
  PRODUCT_REPOSITORY_OWNER,
  PRODUCT_REPOSITORY_URL,
} from '@repo/api/constants/product-config'
import type { DashboardDocsMethodSummary } from '@repo/api/types/interfaces/dashboard-docs'
import { m } from '@repo/messages/paraglide/messages'
import { TOKEN_KINDS } from '@repo/ui/constants/docs'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

const everyMethod = (): DashboardDocsMethodSummary[] =>
  DOCS_RESOURCES.flatMap((resource) => resource.methods)

export const SITE_ABOUT_METHODS: number = everyMethod().length

export const SITE_ABOUT_TOOLS: number = everyMethod().filter(
  (method) => method.tool !== null,
).length

export const SITE_ABOUT_CODES: number = DOCS_FACTS.counts.kinds + DOCS_FACTS.counts.errors

export const SITE_ABOUT_EVENTS: number = DOCS_FACTS.counts.events

export const SITE_ABOUT_PLATFORM_PATH: string = fillPath(APP_PATHS.PROVIDER, {
  provider: APP_SLUG,
})

export const SITE_ABOUT_AUTOMATIONS_PATH: string = fillPath(APP_PATHS.FEATURE, {
  feature: 'automations',
})

export const SITE_ABOUT_REPOSITORY: string = `${PRODUCT_REPOSITORY_OWNER}/${PRODUCT_REPOSITORY_NAME}`

export const SITE_ABOUT_REPOSITORY_MARK: string = 'github'

export const SITE_ABOUT_FACTS: HomepageFact[] = [
  {
    id: 'methods',
    icon: BracketsCurly,
    title: () => m['site.about.factMethodsTitle']({ count: SITE_ABOUT_METHODS }),
    line: () => m['site.about.factMethodsLine'](),
  },
  {
    id: 'tools',
    icon: Robot,
    title: () => m['site.about.factToolsTitle']({ count: SITE_ABOUT_TOOLS }),
    line: () => m['site.about.factToolsLine'](),
  },
  {
    id: 'codes',
    icon: WarningCircle,
    title: () => m['site.about.factCodesTitle']({ count: SITE_ABOUT_CODES }),
    line: () => m['site.about.factCodesLine'](),
  },
  {
    id: 'events',
    icon: WebhooksLogo,
    title: () => m['site.about.factEventsTitle']({ count: SITE_ABOUT_EVENTS }),
    line: () => m['site.about.factEventsLine'](),
  },
]

export const SITE_ABOUT_RULES: SiteSignpost[] = [
  {
    id: 'screens',
    icon: Browser,
    label: () => m['site.about.screensLabel'](),
    title: () => m['site.about.screensTitle'](),
    lede: () => m['site.about.screensLine'](),
    action: () => m['site.about.screensAction'](),
    to: APP_PATHS.FEATURES,
  },
  {
    id: 'secrets',
    icon: Key,
    label: () => m['site.about.secretsLabel'](),
    title: () => m['site.about.secretsTitle'](),
    lede: () => m['site.about.secretsLine'](),
    action: () => m['site.about.secretsAction'](),
    to: docsPagePath(DOCS_HEADS.AUTHENTICATION.slug),
  },
  {
    id: 'assistant',
    icon: Sparkle,
    label: () => m['site.about.assistantLabel'](),
    title: () => m['site.about.assistantTitle'](),
    lede: () => m['site.about.assistantLine'](),
    action: () => m['site.about.assistantAction'](),
    to: SITE_ASK_PATH,
  },
  {
    id: 'billing',
    icon: CreditCard,
    label: () => m['site.about.billingLabel'](),
    title: () => m['site.about.billingTitle'](),
    lede: () => m['site.about.billingLine'](),
    action: () => m['site.about.billingAction'](),
    to: APP_PATHS.PRICING,
  },
  {
    id: 'services',
    icon: Plugs,
    label: () => m['site.about.servicesLabel'](),
    title: () => m['site.about.servicesTitle'](),
    lede: () => m['site.about.servicesLine'](),
    action: () => m['site.about.servicesAction'](),
    to: docsPagePath(DOCS_HEADS.ERRORS.slug),
  },
  {
    id: 'automations',
    icon: FlowArrow,
    label: () => m['site.about.automationsLabel'](),
    title: () => m['site.about.automationsTitle'](),
    lede: () => m['site.about.automationsLine'](),
    action: () => m['site.about.automationsAction'](),
    to: SITE_ABOUT_AUTOMATIONS_PATH,
  },
]

export const SITE_ABOUT_WHY: HomepageFact[] = [
  {
    id: 'whole',
    icon: Stack,
    title: () => m['site.about.whyWholeTitle'](),
    line: () => m['site.about.whyWholeLine'](),
  },
  {
    id: 'same',
    icon: Equals,
    title: () => m['site.about.whySameTitle'](),
    line: () => m['site.about.whySameLine'](),
  },
  {
    id: 'every',
    icon: ListChecks,
    title: () => m['site.about.whyEveryTitle'](),
    line: () => m['site.about.whyEveryLine'](),
  },
]

export const SITE_ABOUT_COMMITMENTS: SiteSignpost[] = [
  {
    id: 'privacy',
    icon: LockKey,
    label: () => m['site.about.privacyLabel'](),
    title: () => m['site.about.privacyTitle'](),
    lede: () => m['site.about.privacyLine'](),
    action: () => m['site.about.privacyAction'](),
    to: APP_PATHS.PRIVACY,
  },
  {
    id: 'open',
    icon: GitBranch,
    label: () => m['site.about.openLabel'](),
    title: () => m['site.about.openTitle'](),
    lede: () => m['site.about.openLine'](),
    action: () => m['site.about.openAction'](),
    href: PRODUCT_REPOSITORY_URL,
  },
  {
    id: 'access',
    icon: UsersThree,
    label: () => m['site.about.accessLabel'](),
    title: () => m['site.about.accessTitle'](),
    lede: () => m['site.about.accessLine'](),
    action: () => m['site.about.accessAction'](),
    to: APP_PATHS.SELF_HOST,
  },
]

export const siteAboutHeroRest = (): string =>
  m['site.about.heroRest']({ product: PRODUCT_NAME, platform: APP_NAME })

export const siteAboutWhyRest = (): string => m['site.about.whyRest']({ product: PRODUCT_NAME })

export const siteAboutPlatformLead = (): string =>
  m['site.about.platformLead']({ platform: APP_NAME })

export const siteAboutPlatformRest = (): string =>
  m['site.about.platformRest']({ product: PRODUCT_NAME, platform: APP_NAME })

export const siteAboutPlatform = (): PropertyListItem[] => [
  {
    id: 'send',
    label: m['site.about.platformSend'](),
    value: m['site.about.platformSendValue'](),
  },
  {
    id: 'receive',
    label: m['site.about.platformReceive'](),
    value: m['site.about.platformReceiveValue'](),
  },
  {
    id: 'domains',
    label: m['site.about.platformDomains'](),
    value: m['site.about.platformDomainsValue'](),
  },
  {
    id: 'events',
    label: m['site.about.platformEvents'](),
    value: m['site.about.platformEventsValue'](),
  },
]

export const siteAboutRepository = (): PropertyListItem[] => [
  {
    id: 'address',
    label: m['site.about.repoAddress'](),
    tokens: [
      {
        text: PRODUCT_REPOSITORY_URL.slice(0, -SITE_ABOUT_REPOSITORY.length),
        kind: TOKEN_KINDS.STRING,
      },
      { text: SITE_ABOUT_REPOSITORY, kind: TOKEN_KINDS.PATH },
    ],
  },
  { id: 'holds', label: m['site.about.repoHolds'](), value: m['site.about.repoHoldsValue']() },
  {
    id: 'licence',
    label: m['site.about.repoLicence'](),
    value: m['site.about.repoLicenceValue'](),
  },
]

export const siteAboutQuestions = (): FaqEntry[] => [
  {
    q: m['site.about.whoQ']({ product: PRODUCT_NAME }),
    a: m['site.about.whoA']({ platform: APP_NAME }),
  },
  {
    q: m['site.about.nameQ']({ product: PRODUCT_NAME }),
    a: namedApart(m['site.about.nameA'](PRODUCT_NAMESAKE)),
  },
  { q: m['site.about.freeQ'](), a: m['site.about.freeA']({ services: siteServices() }) },
  { q: m['site.about.licenceQ'](), a: m['site.about.licenceA']() },
  { q: m['site.about.cloudQ'](), a: m['site.about.cloudA']() },
]

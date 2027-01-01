import { DASHBOARD_SERVICE_LABELS, DASHBOARD_SERVICE_LOOKS } from '@/constants/dashboard-plan'
import { docsTable } from '@/constants/docs'
import {
  DOCS_HOSTING_AMAZON_SES_KEY_ID,
  DOCS_HOSTING_AMAZON_SES_REGION,
  DOCS_HOSTING_AMAZON_SES_SECRET,
  DOCS_HOSTING_CLOUDFLARE_TOKEN,
  DOCS_HOSTING_OPEN_EMAIL_KEY,
} from '@/constants/docs-hosting'
import { siteServerHas } from '@/constants/site-changelog-npm'
import { SITE_PLATFORM_ENV_KEY } from '@/constants/site-platform'
import { SITE_SELF_HOST_ENV } from '@/constants/site-self-host-env'
import { SITE_SERVER_SIZES } from '@/constants/site-server-size'
import {
  SITE_SERVER_AMAZON_SES_VERSION,
  SITE_SERVER_CLOUDFLARE_VERSION,
  SITE_SERVER_EVEN_WAYS_VERSION,
  SITE_SERVER_OPEN_EMAIL_VERSION,
} from '@/constants/site-server-versions'
import { siteOtherServices, siteServices, siteServicesNoted } from '@/constants/site-services'
import type { DashboardService } from '@/types/interfaces/dashboard-plan'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type { SiteSelfHostSendingKey, SiteSelfHostStepIds } from '@/types/interfaces/site-self-host'
import type { DocsBlock } from '@/types/types/docs'
import {
  AppWindow,
  EnvelopeSimple,
  FolderSimple,
  Globe,
  HardDrives,
  Key,
  LockSimple,
  PaperPlaneTilt,
  Plugs,
  ShieldCheck,
  SignIn,
  SlidersHorizontal,
  Sparkle,
  TerminalWindow,
  UserCircle,
} from '@phosphor-icons/react'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { APP_NAME } from '@repo/api/constants/app-config'
import { CLOUDFLARE_EMAIL_NAME } from '@repo/api/constants/cloudflare-names'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { PRODUCT_ENGINE_NAME, PRODUCT_SERVER_COMMAND } from '@repo/api/constants/product-config'
import { DASHBOARD_SERVICE_IDS, DASHBOARD_SERVICE_STATES } from '@repo/api/constants/dashboard-sets'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import { COMPANY_ICONS } from '@repo/ui/constants/company-icons'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_SELF_HOST_STEP_IDS: SiteSelfHostStepIds = {
  SERVER: 'server',
  DOMAIN: 'domain',
  SECRET: 'secret',
  SERVICES: 'services',
}

const named = (...names: string[]): string => names.map((name) => `\`${name}\``).join(', ')

const tableOf = (rows: string[][]): DocsBlock[] => [
  docsTable(
    m['site.selfHost.valuesLabel'](),
    [m['site.selfHost.valuesName'](), m['site.selfHost.valuesWhat']()],
    rows,
  ),
]

export const siteSelfHostServer = (): DocsBlock[] =>
  tableOf([
    [named(SITE_SELF_HOST_ENV.SERVER_DATA_DIR), m['site.selfHost.valueDataDir']()],
    [
      named(SITE_SELF_HOST_ENV.SERVER_HOST, SITE_SELF_HOST_ENV.SERVER_PORT),
      m['site.selfHost.valueListen'](),
    ],
  ])

export const siteSelfHostDomain = (): DocsBlock[] =>
  tableOf([[named(SITE_SELF_HOST_ENV.SERVER_URL), m['site.selfHost.valueUrl']()]])

export const siteSelfHostSecret = (): DocsBlock[] =>
  tableOf([[named(SITE_SELF_HOST_ENV.AUTH_SECRET), m['site.selfHost.valueSecret']()]])

export const SITE_SELF_HOST_SENDING_KEYS: SiteSelfHostSendingKey[] = [
  {
    service: OPEN_EMAIL_NAME,
    since: SITE_SERVER_OPEN_EMAIL_VERSION,
    names: [DOCS_HOSTING_OPEN_EMAIL_KEY],
    line: () =>
      siteServerHas(SITE_SERVER_EVEN_WAYS_VERSION)
        ? m['site.selfHost.valueMailKey']({ name: OPEN_EMAIL_NAME })
        : m['site.selfHost.valueSendingKey']({ name: OPEN_EMAIL_NAME }),
  },
  {
    service: CLOUDFLARE_EMAIL_NAME,
    since: SITE_SERVER_CLOUDFLARE_VERSION,
    names: [DOCS_HOSTING_CLOUDFLARE_TOKEN],
    line: () => m['site.selfHost.valueMailKey']({ name: CLOUDFLARE_EMAIL_NAME }),
  },
  {
    service: AMAZON_SES_NAME,
    since: SITE_SERVER_AMAZON_SES_VERSION,
    names: [
      DOCS_HOSTING_AMAZON_SES_REGION,
      DOCS_HOSTING_AMAZON_SES_KEY_ID,
      DOCS_HOSTING_AMAZON_SES_SECRET,
    ],
    line: () => m['site.selfHost.valueMailKey']({ name: AMAZON_SES_NAME }),
  },
]

export const siteSelfHostServices = (): DocsBlock[] =>
  tableOf([
    [named(SITE_PLATFORM_ENV_KEY), m['site.selfHost.valuePlatformKey']({ platform: APP_NAME })],
    ...SITE_SELF_HOST_SENDING_KEYS.filter(({ since }) => siteServerHas(since)).map(
      ({ names, line }) => [named(...names), line()],
    ),
    [named(SITE_SELF_HOST_ENV.MAIL_FROM), m['site.selfHost.valueMailFrom']()],
    [
      named(SITE_SELF_HOST_ENV.GOOGLE_CLIENT_ID, SITE_SELF_HOST_ENV.GOOGLE_CLIENT_SECRET),
      m['site.selfHost.valueGoogle'](),
    ],
    [
      named(SITE_SELF_HOST_ENV.GITHUB_CLIENT_ID, SITE_SELF_HOST_ENV.GITHUB_CLIENT_SECRET),
      m['site.selfHost.valueGithub'](),
    ],
    [named(SITE_SELF_HOST_ENV.OPEN_ROUTER_API_KEY), m['site.selfHost.valueModel']()],
    [named(SITE_SELF_HOST_ENV.AI_CHAT_MODEL), m['site.selfHost.valueModelName']()],
  ])

export const SITE_SELF_HOST_FACTS: HomepageFact[] = [
  {
    id: 'program',
    icon: AppWindow,
    title: () => m['site.selfHost.factProgramTitle'](),
    line: () => m['site.selfHost.factProgramLine'](),
  },
  {
    id: 'folder',
    icon: FolderSimple,
    title: () => m['site.selfHost.factFolderTitle'](),
    line: () => m['site.selfHost.factFolderLine'](),
  },
  {
    id: 'closed',
    icon: LockSimple,
    title: () => m['site.selfHost.factClosedTitle'](),
    line: () => m['site.selfHost.factClosedLine'](),
  },
  {
    id: 'secret',
    icon: Key,
    title: () => m['site.selfHost.factSecretTitle'](),
    line: () => m['site.selfHost.factSecretLine'](),
  },
]

export const SITE_SELF_HOST_SETUP_FACTS: HomepageFact[] = [
  {
    id: 'docker',
    icon: COMPANY_ICONS.DOCKER,
    title: () => m['site.selfHost.setupDockerTitle'](),
    line: () => m['site.selfHost.setupDockerLine'](),
  },
  {
    id: 'https',
    icon: ShieldCheck,
    title: () => m['site.selfHost.setupHttpsTitle'](),
    line: () => m['site.selfHost.setupHttpsLine'](),
  },
  {
    id: 'mail',
    icon: EnvelopeSimple,
    title: () => m['site.selfHost.setupMailTitle'](),
    line: () => m['site.selfHost.setupMailLine'](),
  },
  {
    id: 'command',
    icon: TerminalWindow,
    title: () => PRODUCT_SERVER_COMMAND,
    line: () => m['site.selfHost.setupCommandLine'](),
  },
]

export const SITE_SELF_HOST_PAIR_CLASS: string = 'bg-background grid gap-4 py-10 md:grid-cols-2'

export const SITE_SELF_HOST_TRIO_CLASS: string = 'bg-background grid gap-4 py-10 lg:grid-cols-3'

export const SITE_SELF_HOST_FIVE_CLASS: string =
  'bg-background grid gap-4 py-10 md:grid-cols-6 md:[&>li]:col-span-3 lg:[&>li:nth-child(n+3)]:col-span-2 md:max-lg:[&>li:last-child]:col-span-6'

export const SITE_SELF_HOST_WAYS_CLASSES: Record<number, string> = {
  3: SITE_SELF_HOST_TRIO_CLASS,
  5: SITE_SELF_HOST_FIVE_CLASS,
}

export const SITE_SELF_HOST_PATH_STEPS: HomepageFact[] = [
  {
    id: 'install',
    icon: TerminalWindow,
    title: () => m['site.selfHost.pathInstallTitle'](),
    line: () => m['site.selfHost.pathInstallLine'](),
  },
  {
    id: 'owner',
    icon: UserCircle,
    title: () => m['homepage.selfHost.startOwnerTitle'](),
    line: () => m['homepage.selfHost.startOwnerLine'](),
  },
  {
    id: 'sending',
    icon: Globe,
    title: () => m['homepage.selfHost.startSendingTitle'](),
    line: () =>
      m['homepage.selfHost.startSendingLine']({
        engine: PRODUCT_ENGINE_NAME,
        services: siteServices(),
      }),
  },
  {
    id: 'send',
    icon: PaperPlaneTilt,
    title: () => m['homepage.selfHost.startSendTitle'](),
    line: () => m['homepage.selfHost.startSendLine'](),
  },
]

export const SITE_SELF_HOST_STEPS: SiteStep[] = [
  {
    id: SITE_SELF_HOST_STEP_IDS.SERVER,
    icon: HardDrives,
    title: () => m['site.selfHost.needServerTitle'](),
    line: () =>
      m['site.selfHost.needServerLine']({
        cpus: SITE_SERVER_SIZES.SMALLEST.cpus,
        memory: SITE_SERVER_SIZES.SMALLEST.memoryGb,
        disk: SITE_SERVER_SIZES.SMALLEST.diskGb,
      }),
  },
  {
    id: SITE_SELF_HOST_STEP_IDS.DOMAIN,
    icon: Globe,
    title: () => m['site.selfHost.needDomainTitle'](),
    line: () => m['site.selfHost.needDomainLine'](),
  },
  {
    id: SITE_SELF_HOST_STEP_IDS.SECRET,
    icon: Key,
    title: () => m['site.selfHost.needSecretTitle'](),
    line: () => m['site.selfHost.needSecretLine'](),
  },
  {
    id: SITE_SELF_HOST_STEP_IDS.SERVICES,
    icon: Plugs,
    title: () => m['site.selfHost.needServicesTitle'](),
    line: () => m['site.selfHost.needServicesLine'](),
  },
]

export const SITE_SELF_HOST_OFF_FACTS: HomepageFact[] = [
  {
    id: 'sending',
    icon: PaperPlaneTilt,
    title: () => m['site.selfHost.offSendingTitle'](),
    line: () => m['site.selfHost.offSendingLine']({ services: siteServices() }),
  },
  {
    id: 'sign-in',
    icon: SignIn,
    title: () => m['site.selfHost.offSignInTitle'](),
    line: () => m['site.selfHost.offSignInLine'](),
  },
  {
    id: 'limits',
    icon: SlidersHorizontal,
    title: () => m['site.selfHost.offLimitsTitle'](),
    line: () => m['site.selfHost.offLimitsLine'](),
  },
  {
    id: 'assistant',
    icon: Sparkle,
    title: () => m['site.selfHost.offAssistantTitle'](),
    line: () => m['site.selfHost.offAssistantLine'](),
  },
]

export const SITE_SELF_HOST_LINKED_SERVICES: string[] = [
  DASHBOARD_SERVICE_IDS.SENDING,
  DASHBOARD_SERVICE_IDS.RECEIVING,
]

export const SITE_SELF_HOST_BUILT_IN_SERVICES: string[] = [
  DASHBOARD_SERVICE_IDS.API,
  DASHBOARD_SERVICE_IDS.WEBHOOKS,
  DASHBOARD_SERVICE_IDS.IMAGES,
]

export const siteSelfHostServiceList = (linked: boolean): DashboardService[] =>
  valuesOf(DASHBOARD_SERVICE_IDS).map((id) => ({
    id,
    label: DASHBOARD_SERVICE_LABELS[id]?.(),
    status:
      DASHBOARD_SERVICE_LOOKS[
        SITE_SELF_HOST_BUILT_IN_SERVICES.includes(id) ||
        (linked && SITE_SELF_HOST_LINKED_SERVICES.includes(id))
          ? DASHBOARD_SERVICE_STATES.OK
          : DASHBOARD_SERVICE_STATES.OFF
      ],
  }))

export const siteSelfHostQuestions = (): FaqEntry[] => [
  { q: m['site.selfHost.questionSame'](), a: m['site.selfHost.answerSame']() },
  {
    q: m['site.selfHost.questionCost'](),
    a: m['site.selfHost.answerCost']({ platform: APP_NAME }),
  },
  {
    q: m['site.selfHost.questionWithout']({ platform: APP_NAME }),
    a: siteServicesNoted(
      m['site.selfHost.answerWithoutServices']({
        platform: APP_NAME,
        services: siteOtherServices(),
      }),
    ),
  },
  { q: m['site.selfHost.questionData'](), a: m['site.selfHost.answerData']() },
  {
    q: m['site.selfHost.questionUpdates'](),
    a: m['site.selfHost.answerUpdates']({ version: SITE_SERVER_OPEN_EMAIL_VERSION }),
  },
  { q: m['site.selfHost.questionAgents'](), a: m['site.selfHost.answerAgents']() },
  { q: m['site.selfHost.questionSmtp'](), a: m['site.selfHost.answerSmtp']() },
  { q: m['site.selfHost.questionOneClick'](), a: m['site.selfHost.answerOneClick']() },
]

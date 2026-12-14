import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_PAGE_CLI } from '@/constants/docs-pages-cli'
import { DOCS_PAGE_WEBHOOKS } from '@/constants/docs-pages-guides'
import { DOCS_PAGE_API, DOCS_PAGE_SDK } from '@/constants/docs-pages-reference'
import { DOCS_PAGE_SANDBOX } from '@/constants/docs-pages-sandbox'
import { DOCS_PAGE_START } from '@/constants/docs-pages-start'
import { SITE_MS_PER_HOUR } from '@/constants/site'
import { siteCliNoted, siteLanguagesNoted } from '@/constants/site-changelog-npm'
import { siteDocsSignpost } from '@/constants/site-signposts'
import { homepageCount } from '@/lib/homepage-pricing'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type { SiteDevelopersStepIds } from '@/types/interfaces/site-built-for'
import type { SiteSignpost } from '@/types/interfaces/site-signposts'
import {
  ArrowsClockwise,
  BracketsCurly,
  Flask,
  Globe,
  Key,
  Package,
  RocketLaunch,
  TerminalWindow,
  WarningCircle,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_IDEMPOTENCY_TTL_MS } from '@repo/api/constants/dashboard-emails'
import {
  DASHBOARD_TEST_KEY_PREFIX,
  dashboardSandboxAddress,
} from '@repo/api/constants/dashboard-sandbox'
import { DASHBOARD_SANDBOX_OUTCOMES } from '@repo/api/constants/dashboard-sets'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_DEVELOPERS_FILE: string = 'send.ts'

export const SITE_DEVELOPERS_HOOK_FILE: string = 'webhook.ts'

export const SITE_DEVELOPERS_SEND_METHOD: string = 'emails.send'

export const SITE_DEVELOPERS_LOGS_PATH: string = fillPath(APP_PATHS.FEATURE, { feature: 'logs' })

export const SITE_DEVELOPERS_REPEAT_HOURS: number = DASHBOARD_IDEMPOTENCY_TTL_MS / SITE_MS_PER_HOUR

export const SITE_DEVELOPERS_STEP_IDS: SiteDevelopersStepIds = {
  KEY: 'key',
  DOMAIN: 'domain',
  REPEAT: 'repeat',
  ERRORS: 'errors',
}

export const SITE_DEVELOPERS_FACTS: HomepageFact[] = [
  {
    id: 'sdk',
    icon: Package,
    title: () => m['site.developers.sdkTitle'](),
    line: () =>
      m['site.developers.sdkLine']({
        node: DOCS_INDEX.sdk.node,
        python: DOCS_INDEX.languages.python.floor,
        ruby: DOCS_INDEX.languages.ruby.floor,
        go: DOCS_INDEX.languages.go.floor,
        php: DOCS_INDEX.languages.php.floor,
        java: DOCS_INDEX.languages.java.floor,
        dotnet: DOCS_INDEX.languages.dotnet.floor,
        rust: DOCS_INDEX.languages.rust.floor,
      }),
  },
  {
    id: 'errors',
    icon: WarningCircle,
    title: () =>
      m['site.developers.errorsTitle']({ count: homepageCount(DOCS_INDEX.errors.length) }),
    line: () => m['site.developers.errorsLine'](),
  },
  {
    id: 'events',
    icon: WebhooksLogo,
    title: () =>
      m['site.developers.eventsTitle']({ count: homepageCount(DOCS_INDEX.events.length) }),
    line: () => m['site.developers.eventsLine'](),
  },
  {
    id: 'openapi',
    icon: BracketsCurly,
    title: () => m['homepage.developers.openApiTitle'](),
    line: () => m['homepage.developers.openApiLine'](),
  },
]

export const SITE_DEVELOPERS_STEPS: SiteStep[] = [
  {
    id: SITE_DEVELOPERS_STEP_IDS.KEY,
    icon: Key,
    title: () => m['site.developers.stepKeyTitle'](),
    line: () => m['site.developers.stepKeyLine'](),
  },
  {
    id: SITE_DEVELOPERS_STEP_IDS.DOMAIN,
    icon: Globe,
    title: () => m['site.developers.stepDomainTitle'](),
    line: () => m['site.developers.stepDomainLine'](),
  },
  {
    id: SITE_DEVELOPERS_STEP_IDS.REPEAT,
    icon: ArrowsClockwise,
    title: () => m['site.developers.stepRepeatTitle'](),
    line: () => m['site.developers.stepRepeatLine']({ hours: SITE_DEVELOPERS_REPEAT_HOURS }),
  },
  {
    id: SITE_DEVELOPERS_STEP_IDS.ERRORS,
    icon: WarningCircle,
    title: () => m['site.developers.stepErrorsTitle'](),
    line: () => m['site.developers.stepErrorsLine'](),
  },
]

const guide = (): string => m['site.developers.docsGuide']()

const reference = (): string => m['site.developers.docsReference']()

export const SITE_DEVELOPERS_SIGNPOSTS: SiteSignpost[] = [
  siteDocsSignpost(DOCS_PAGE_START, RocketLaunch, guide),
  siteDocsSignpost(DOCS_PAGE_SDK, Package, reference),
  siteDocsSignpost(DOCS_PAGE_CLI, TerminalWindow, reference),
  siteDocsSignpost(DOCS_PAGE_API, BracketsCurly, reference),
  siteDocsSignpost(DOCS_PAGE_WEBHOOKS, WebhooksLogo, guide),
  siteDocsSignpost(DOCS_PAGE_SANDBOX, Flask, guide),
]

export const siteDevelopersQuestions = (): FaqEntry[] => [
  { q: m['homepage.questions.sdkQ'](), a: siteCliNoted(siteLanguagesNoted(m['homepage.questions.sdkA']())) },
  { q: m['site.developers.languagesQ'](), a: m['site.developers.languagesA']() },
  {
    q: m['homepage.questions.testQ'](),
    a: m['homepage.questions.testA']({
      prefix: DASHBOARD_TEST_KEY_PREFIX,
      address: dashboardSandboxAddress(DASHBOARD_SANDBOX_OUTCOMES.BOUNCED),
    }),
  },
  { q: m['homepage.questions.hooksQ'](), a: m['homepage.questions.hooksA']() },
  {
    q: m['site.developers.twiceQ'](),
    a: m['site.developers.twiceA']({ hours: SITE_DEVELOPERS_REPEAT_HOURS }),
  },
  { q: m['homepage.questions.agentQ'](), a: m['homepage.questions.agentA']() },
]

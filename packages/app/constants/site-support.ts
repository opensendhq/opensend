import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_FACTS } from '@/constants/docs-facts.generated'
import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import { siteDocsSignpost } from '@/constants/site-signposts'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteSignpost } from '@/types/interfaces/site-signposts'
import {
  ArrowsClockwise,
  EyeSlash,
  Fingerprint,
  Gauge,
  Globe,
  Key,
  ListMagnifyingGlass,
  PaperPlaneTilt,
  Target,
  Warning,
  WebhooksLogo,
  BracketsCurly,
} from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import {
  DASHBOARD_ERROR_STATUS,
  DASHBOARD_REQUEST_ID_HEADER,
} from '@repo/api/constants/dashboard'
import { DASHBOARD_ERROR_CODES, DASHBOARD_REFUSALS } from '@repo/api/constants/dashboard-sets'
import { fillPath } from '@repo/api/constants/paths'
import { PRODUCT_SUPPORT_EMAIL } from '@repo/api/constants/product-config'
import type { DashboardDocsMethodSummary } from '@repo/api/types/interfaces/dashboard-docs'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'

export const SITE_SUPPORT_SEND_METHOD: string = 'emails.send'

export const SITE_SUPPORT_LOGS_METHOD: string = 'logs.list'

export const SITE_SUPPORT_LOGS_PATH: string = fillPath(APP_PATHS.FEATURE, { feature: 'logs' })

export const SITE_SUPPORT_CODES: number = DOCS_FACTS.counts.errors

const methodNamed = (name: string): DashboardDocsMethodSummary | undefined =>
  DOCS_RESOURCES
    .flatMap((resource) => resource.methods)
    .find((method) => method.name === name)

const openPage = (): string => m['site.support.docsOpen']()

export const SITE_SUPPORT_ASK_TOOL: string = methodNamed(SITE_SUPPORT_LOGS_METHOD)?.tool ?? ''

export const siteSupportAskAnswer = (): string => {
  const send = methodNamed(SITE_SUPPORT_SEND_METHOD)
  const fault = DOCS_INDEX.errors.find(
    (error) => error.code === DASHBOARD_REFUSALS.DOMAIN_NOT_VERIFIED,
  )

  return m['site.support.askAnswer']({
    request: [send?.verb, send?.path].join(' '),
    status: fault?.status ?? 0,
    code: fault?.code ?? '',
    message: fault?.message ?? '',
  })
}

export const SITE_SUPPORT_DOCS: SiteSignpost[] = [
  siteDocsSignpost(DOCS_HEADS.ERRORS, Warning, openPage),
  siteDocsSignpost(DOCS_HEADS.LIMITS, Gauge, openPage),
  siteDocsSignpost(DOCS_HEADS.AUTHENTICATION, Key, openPage),
  siteDocsSignpost(DOCS_HEADS.SENDING, PaperPlaneTilt, openPage),
  siteDocsSignpost(DOCS_HEADS.DOMAINS, Globe, openPage),
  siteDocsSignpost(DOCS_HEADS.WEBHOOKS, WebhooksLogo, openPage),
]

export const SITE_SUPPORT_TRACES: HomepageFact[] = [
  {
    id: 'id',
    icon: Fingerprint,
    title: () => m['site.support.traceIdTitle'](),
    line: () => m['site.support.traceIdLine']({ header: DASHBOARD_REQUEST_ID_HEADER }),
  },
  {
    id: 'log',
    icon: ListMagnifyingGlass,
    title: () => m['site.support.traceLogTitle'](),
    line: () => m['site.support.traceLogLine'](),
  },
  {
    id: 'retry',
    icon: ArrowsClockwise,
    title: () => m['site.support.traceRetryTitle'](),
    line: () =>
      m['site.support.traceRetryLine']({
        busy: DASHBOARD_ERROR_STATUS[DASHBOARD_ERROR_CODES.RATE_LIMITED],
        down: DASHBOARD_ERROR_STATUS[DASHBOARD_ERROR_CODES.UNAVAILABLE],
        input: DASHBOARD_ERROR_STATUS[DASHBOARD_ERROR_CODES.VALIDATION_ERROR],
      }),
  },
]

export const SITE_SUPPORT_REPORT: HomepageFact[] = [
  {
    id: 'id',
    icon: Fingerprint,
    title: () => m['site.support.reportIdTitle'](),
    line: () => m['site.support.reportIdLine'](),
  },
  {
    id: 'method',
    icon: BracketsCurly,
    title: () => m['site.support.reportMethodTitle'](),
    line: () => m['site.support.reportMethodLine']({ method: SITE_SUPPORT_SEND_METHOD }),
  },
  {
    id: 'expected',
    icon: Target,
    title: () => m['site.support.reportExpectedTitle'](),
    line: () => m['site.support.reportExpectedLine'](),
  },
  {
    id: 'secret',
    icon: EyeSlash,
    title: () => m['site.support.reportSecretTitle'](),
    line: () => m['site.support.reportSecretLine'](),
  },
]

export const siteSupportQuestions = (): FaqEntry[] => [
  {
    q: m['site.support.phoneQ'](),
    a: m['site.support.phoneA']({ email: PRODUCT_SUPPORT_EMAIL }),
  },
  { q: m['site.support.timeQ'](), a: m['site.support.timeA']() },
  { q: m['site.support.securityQ'](), a: m['site.support.securityA']() },
  { q: m['site.support.billQ'](), a: m['site.support.billA']() },
  { q: m['site.support.fixQ'](), a: m['site.support.fixA']() },
  { q: m['site.support.hostQ'](), a: m['site.support.hostA']() },
]

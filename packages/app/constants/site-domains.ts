import { DASHBOARD_RECORD_COLUMNS, DASHBOARD_RECORDS } from '@/constants/dashboard'
import { DASHBOARD_DOMAIN_LOOKS } from '@/constants/dashboard-live'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import {
  HOMEPAGE_API_DOMAIN_ID,
  HOMEPAGE_CONSOLE_DOMAIN,
  HOMEPAGE_RECORD_ROWS,
} from '@/constants/homepage-console'
import { SITE_OPERATIONS_LIST_FORMAT } from '@/constants/site-operations'
import { HOMEPAGE_ONE_DOMAIN } from '@/constants/homepage-pricing'
import { homepageCount } from '@/lib/homepage-pricing'
import type { DashboardRecord } from '@/types/interfaces/dashboard'
import type { HomepageFact, HomepageRecordRow } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type { SiteDomainsSteps } from '@/types/interfaces/site-domains'
import {
  At,
  Bug,
  CheckCircle,
  ClockCountdown,
  ClockCounterClockwise,
  CursorClick,
  EnvelopeOpen,
  Key,
  MagnifyingGlass,
  PlusCircle,
  SealCheck,
  ShieldCheck,
  Stack,
  TrayArrowDown,
  UploadSimple,
  WarningCircle,
  WebhooksLogo,
  Wrench,
} from '@phosphor-icons/react'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_NAME } from '@repo/api/constants/app-config'
import { DASHBOARD_LIMIT_IDS } from '@repo/api/constants/dashboard'
import { DASHBOARD_PLAN_ORDER, DASHBOARD_PLANS } from '@repo/api/constants/dashboard-plans'
import {
  DASHBOARD_DOMAIN_STATUSES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_SCOPES,
  DASHBOARD_WEBHOOK_EVENTS,
} from '@repo/api/constants/dashboard-sets'
import { fillPath } from '@repo/api/constants/paths'
import type { DashboardPlanOffer } from '@repo/api/types/interfaces/dashboard'
import { m } from '@repo/messages/paraglide/messages'
import { getLocale } from '@repo/messages/paraglide/runtime'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { DATA_HIDE_BELOWS } from '@repo/ui/constants/ui'
import type { TimelineItem } from '@repo/ui/types/interfaces/shell'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'

const offers = (): DashboardPlanOffer[] => DASHBOARD_PLAN_ORDER.map((id) => DASHBOARD_PLANS[id])

const domainLimit = (plan: DashboardPlanOffer | undefined): number | undefined =>
  plan?.limits[DASHBOARD_LIMIT_IDS.DOMAINS]

const domainsOn = (plan: DashboardPlanOffer | undefined): string =>
  homepageCount(domainLimit(plan) ?? 0)

const listed = (names: string[]): string =>
  new Intl.ListFormat(getLocale(), SITE_OPERATIONS_LIST_FORMAT).format(names)

const unlimitedOffers = (): DashboardPlanOffer[] =>
  offers().filter((plan) => domainLimit(plan) === undefined)

const domainTools = (): number =>
  DOCS_RESOURCES
    .find((resource) => resource.namespace === DASHBOARD_NAMESPACES.DOMAINS)
    ?.methods.filter((method) => Boolean(method.tool)).length ?? 0

export const SITE_DOMAINS_STEP_IDS: SiteDomainsSteps = {
  ADD: 'add',
  PUBLISH: 'publish',
  CHECK: 'check',
  VERIFIED: 'verified',
}

export const SITE_DOMAINS_VERIFY_STEP_MS: number = 950

export const SITE_DOMAINS_VERIFY_WAIT_STEPS: number = 2

export const SITE_DOMAINS_VERIFY_REST_STEPS: number = 6

export const SITE_DOMAINS_VERIFY_PATH: string = fillPath(API_PATHS.DASHBOARD_DOMAIN_VERIFY, {
  id: HOMEPAGE_API_DOMAIN_ID,
})

export const SITE_DOMAINS_VALUE_COLUMN: string = 'value'

export const SITE_DOMAINS_RECORD_COLUMNS = (): DataColumn<DashboardRecord>[] => DASHBOARD_RECORD_COLUMNS().map(
  (column) =>
    column.id === SITE_DOMAINS_VALUE_COLUMN
      ? { ...column, hideBelow: DATA_HIDE_BELOWS.MD }
      : column,
)

export const siteDomainsVerifySteps = (): number =>
  SITE_DOMAINS_VERIFY_WAIT_STEPS + DASHBOARD_RECORDS().length + SITE_DOMAINS_VERIFY_REST_STEPS

export const siteDomainsFound = (step: number): number =>
  Math.max(0, Math.min(DASHBOARD_RECORDS().length, step - SITE_DOMAINS_VERIFY_WAIT_STEPS + 1))

export const siteDomainsRecords = (found: number): DashboardRecord[] =>
  DASHBOARD_RECORDS().map((record, index) => {
    const look =
      DASHBOARD_DOMAIN_LOOKS()[
        index < found ? DASHBOARD_DOMAIN_STATUSES.VERIFIED : DASHBOARD_DOMAIN_STATUSES.PENDING
      ]
    return { ...record, status: look.badge, statusLabel: look.label }
  })

export const SITE_DOMAINS_PUBLISHED = (): HomepageRecordRow[] =>
  HOMEPAGE_RECORD_ROWS.map((row) => ({
    ...row,
    tone: TIMELINE_TONES.WARNING,
    status: () => m['homepage.console.recordPending'](),
  }))

export const siteDomainsPlanList = (): string => {
  const unlimited = unlimitedOffers().map((plan) => plan.name)
  return listed([
    ...offers()
      .filter((plan) => domainLimit(plan) !== undefined)
      .map((plan) => m['site.domains.planCount']({ count: domainsOn(plan), plan: plan.name })),
    ...(unlimited.length > 0
      ? [m['site.domains.planUnlimited']({ plans: listed(unlimited) })]
      : []),
  ])
}

export const SITE_DOMAINS_FACTS: HomepageFact[] = [
  {
    id: 'address',
    icon: At,
    title: () => m['site.domains.addressTitle'](),
    line: () => m['site.domains.addressLine'](),
  },
  {
    id: 'receive',
    icon: TrayArrowDown,
    title: () => m['site.domains.receiveTitle'](),
    line: () => m['site.domains.receiveLine'](),
  },
  {
    id: 'plan',
    icon: Stack,
    title: () =>
      domainLimit(offers().at(0)) === HOMEPAGE_ONE_DOMAIN
        ? m['site.domains.planTitleOne']({ plan: offers().at(0)?.name ?? '' })
        : m['site.domains.planTitle']({
            count: domainsOn(offers().at(0)),
            plan: offers().at(0)?.name ?? '',
          }),
    line: () =>
      unlimitedOffers().length > 0
        ? m['site.domains.planLineUnlimited']({
            plans: listed(unlimitedOffers().map((plan) => plan.name)),
          })
        : m['site.domains.planLine']({
            count: domainsOn(offers().at(-1)),
            plan: offers().at(-1)?.name ?? '',
          }),
  },
  {
    id: 'key',
    icon: Key,
    title: () => m['site.domains.ownKeyTitle'](),
    line: () => m['site.domains.ownKeyLine'](),
  },
]

export const SITE_DOMAINS_STEPS: SiteStep[] = [
  {
    id: SITE_DOMAINS_STEP_IDS.ADD,
    icon: PlusCircle,
    title: () => m['site.domains.stepAddTitle'](),
    line: () => m['site.domains.stepAddLine'](),
  },
  {
    id: SITE_DOMAINS_STEP_IDS.PUBLISH,
    icon: UploadSimple,
    title: () => m['site.domains.stepPublishTitle'](),
    line: () => m['site.domains.stepPublishLine'](),
  },
  {
    id: SITE_DOMAINS_STEP_IDS.CHECK,
    icon: MagnifyingGlass,
    title: () => m['site.domains.stepCheckTitle'](),
    line: () => m['site.domains.stepCheckLine'](),
  },
  {
    id: SITE_DOMAINS_STEP_IDS.VERIFIED,
    icon: SealCheck,
    title: () => m['site.domains.stepVerifiedTitle'](),
    line: () => m['site.domains.stepVerifiedLine'](),
  },
]

export const SITE_DOMAINS_HISTORY = (): TimelineItem[] => [
  {
    id: 'added',
    title: m['site.domains.historyAdded'](),
    time: '12 Nov, 09:14',
    tone: TIMELINE_TONES.NEUTRAL,
  },
  {
    id: 'missing',
    title: m['site.domains.historyMissing'](),
    description: m['site.domains.historyMissingDetail'](),
    time: '12 Nov, 09:21',
    tone: TIMELINE_TONES.NEUTRAL,
  },
  {
    id: 'verified',
    title: m['site.domains.historyVerified'](),
    time: '12 Nov, 09:26',
    tone: TIMELINE_TONES.SUCCESS,
  },
]

export const SITE_DOMAINS_STATUSES: HomepageFact[] = [
  {
    id: 'pending',
    icon: ClockCountdown,
    title: () => m['site.domains.pendingTitle'](),
    line: () => m['site.domains.pendingLine'](),
  },
  {
    id: 'verified',
    icon: CheckCircle,
    title: () => m['site.domains.verifiedTitle'](),
    line: () => m['site.domains.verifiedLine'](),
  },
  {
    id: 'failed',
    icon: WarningCircle,
    title: () => m['site.domains.failedTitle'](),
    line: () => m['site.domains.failedLine'](),
  },
]

export const SITE_DOMAINS_TRACKING_FACTS: HomepageFact[] = [
  {
    id: 'opens',
    icon: EnvelopeOpen,
    title: () => m['site.domains.opensTitle'](),
    line: () => m['site.domains.opensLine'](),
  },
  {
    id: 'clicks',
    icon: CursorClick,
    title: () => m['site.domains.clicksTitle'](),
    line: () => m['site.domains.clicksLine'](),
  },
  {
    id: 'events',
    icon: WebhooksLogo,
    title: () => m['site.domains.eventsTitle'](),
    line: () =>
      m['site.domains.eventsLine']({
        opened: DASHBOARD_WEBHOOK_EVENTS.EMAIL_OPENED,
        clicked: DASHBOARD_WEBHOOK_EVENTS.EMAIL_CLICKED,
      }),
  },
  {
    id: 'kept',
    icon: ClockCounterClockwise,
    title: () => m['site.domains.keptTitle'](),
    line: () => m['site.domains.keptLine'](),
  },
]

export const SITE_DOMAINS_AGENT_FACTS: HomepageFact[] = [
  {
    id: 'tools',
    icon: Wrench,
    title: () => m['site.domains.toolsTitle']({ count: domainTools() }),
    line: () => m['site.domains.toolsLine'](),
  },
  {
    id: 'check',
    icon: ShieldCheck,
    title: () => m['site.domains.checkTitle'](),
    line: () => m['site.domains.checkLine'](),
  },
  {
    id: 'scope',
    icon: Key,
    title: () => m['site.domains.scopeTitle'](),
    line: () => m['site.domains.scopeLine']({ scope: DASHBOARD_SCOPES.DOMAINS_WRITE }),
  },
  {
    id: 'errors',
    icon: Bug,
    title: () => m['site.domains.errorsTitle'](),
    line: () => m['site.domains.errorsLine'](),
  },
]

export const SITE_DOMAINS_QUESTIONS = (): FaqEntry[] => [
  {
    q: m['site.domains.subdomainQ'](),
    a: m['site.domains.subdomainA']({ domain: HOMEPAGE_CONSOLE_DOMAIN }),
  },
  { q: m['site.domains.waitQ'](), a: m['site.domains.waitA']({ platform: APP_NAME }) },
  { q: m['site.domains.failedQ'](), a: m['site.domains.failedA']() },
  {
    q: m['site.domains.countQ'](),
    a: m['site.domains.countA']({ plans: siteDomainsPlanList() }),
  },
  { q: m['site.domains.keyQ'](), a: m['site.domains.keyA']() },
  { q: m['site.domains.deleteQ'](), a: m['site.domains.deleteA']() },
]

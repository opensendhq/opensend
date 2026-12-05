import { DOCS_INDEX } from '@/constants/docs-index.generated'
import { SITE_MS_PER_DAY, SITE_MS_PER_HOUR } from '@/constants/site'
import type {
  DashboardDeliveryRow,
  DashboardWebhook,
} from '@/types/interfaces/dashboard-lists'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteWebhooksViews } from '@/types/interfaces/site-webhooks'
import type { SiteWebhooksView } from '@/types/types/site-webhooks'
import {
  ArrowsClockwise,
  ArrowsSplit,
  CalendarBlank,
  ClockCountdown,
  Fingerprint,
  Key,
  ListChecks,
  PaperPlaneTilt,
  Signature,
  Stack,
  TestTube,
  Timer,
  WebhooksLogo,
} from '@phosphor-icons/react'
import { DASHBOARD_HOUSEKEEPING } from '@repo/api/constants/dashboard-emails'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_DELIVERY_STATES,
  DASHBOARD_WEBHOOK_EVENTS,
  DASHBOARD_WEBHOOK_STATUSES,
} from '@repo/api/constants/dashboard-sets'
import {
  DASHBOARD_WEBHOOK_BACKOFF_MS,
  DASHBOARD_WEBHOOK_TIMEOUT_MS,
  DASHBOARD_WEBHOOK_UNREACHED,
} from '@repo/api/constants/dashboard-webhooks'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { SegmentedTabItem } from '@repo/ui/types/types/ui'

export const SITE_WEBHOOKS_VIEWS: SiteWebhooksViews = {
  ENDPOINTS: 'endpoints',
  DELIVERIES: 'deliveries',
}

export const SITE_WEBHOOKS_MS_PER_MINUTE: number = 60_000

export const SITE_WEBHOOKS_MS_PER_SECOND: number = 1_000

export const SITE_WEBHOOKS_SECONDS_PER_MINUTE: number = 60

export const SITE_WEBHOOKS_INDENT: number = 2

export const SITE_WEBHOOKS_TIMEOUT_SECONDS: number =
  DASHBOARD_WEBHOOK_TIMEOUT_MS / SITE_WEBHOOKS_MS_PER_SECOND

export const SITE_WEBHOOKS_TRIES: number = DASHBOARD_WEBHOOK_BACKOFF_MS.length + 1

export const SITE_WEBHOOKS_KEPT_DAYS: number =
  (DASHBOARD_HOUSEKEEPING.find(
    (rule) => rule.collection === DASHBOARD_COLLECTIONS.WEBHOOK_DELIVERIES,
  )?.ageMs ?? 0) / SITE_MS_PER_DAY

export const SITE_WEBHOOKS_FRESH_MINUTES: number =
  DOCS_INDEX.sdk.toleranceSeconds / SITE_WEBHOOKS_SECONDS_PER_MINUTE

export const SITE_WEBHOOKS_EVENT_COUNT: number = DOCS_INDEX.events.length

export const SITE_WEBHOOKS_EVENT_MS: number = 3600

export const SITE_WEBHOOKS_VIEW_MS: number = 5200

export const SITE_WEBHOOKS_TRY_MS: number = 1500

export const SITE_WEBHOOKS_REST_STEPS: number = 3

export const SITE_WEBHOOKS_ANSWERS: number[] = [503, 0, 200]

export const SITE_WEBHOOKS_ENDPOINT: string = 'https://example.com/hooks/mail'

export const SITE_WEBHOOKS_DELIVERY_ID: string = 'evt_09:wh_01'

export const SITE_WEBHOOKS_HEADERS: string = Object.entries(DOCS_INDEX.delivery.headers)
  .map(([name, value]) => `${name}: ${value}`)
  .join('\n')

export const SITE_WEBHOOKS_BODY: string = JSON.stringify(
  JSON.parse(DOCS_INDEX.delivery.body),
  null,
  SITE_WEBHOOKS_INDENT,
)

export const siteWebhooksWait = (ms: number): string =>
  ms % SITE_MS_PER_HOUR === 0
    ? m['site.webhooks.waitHours']({ count: ms / SITE_MS_PER_HOUR })
    : m['site.webhooks.waitMinutes']({ count: ms / SITE_WEBHOOKS_MS_PER_MINUTE })

export const siteWebhooksWaits = (): string =>
  DASHBOARD_WEBHOOK_BACKOFF_MS.map(siteWebhooksWait).join(', ')

export const SITE_WEBHOOKS_QUESTIONS = (): FaqEntry[] => [
  { q: m['site.webhooks.addressQ'](), a: m['site.webhooks.addressA']() },
  { q: m['site.webhooks.signedQ'](), a: m['site.webhooks.signedA']() },
  {
    q: m['site.webhooks.downQ'](),
    a: m['site.webhooks.downA']({ waits: siteWebhooksWaits(), tries: SITE_WEBHOOKS_TRIES }),
  },
  { q: m['site.webhooks.twiceQ'](), a: m['site.webhooks.twiceA']() },
  { q: m['site.webhooks.replayQ'](), a: m['site.webhooks.replayA']() },
  {
    q: m['site.webhooks.whichQ'](),
    a: m['site.webhooks.whichA']({ count: SITE_WEBHOOKS_EVENT_COUNT }),
  },
]

export const SITE_WEBHOOKS_VIEW_ITEMS = (): SegmentedTabItem<SiteWebhooksView>[] => [
  {
    value: SITE_WEBHOOKS_VIEWS.ENDPOINTS,
    label: m['site.webhooks.viewEndpoints'](),
    icon: WebhooksLogo,
  },
  {
    value: SITE_WEBHOOKS_VIEWS.DELIVERIES,
    label: m['site.webhooks.viewDeliveries'](),
    icon: ListChecks,
  },
]

export const SITE_WEBHOOKS_ENDPOINTS = (): DashboardWebhook[] => [
  {
    id: 'wh_01',
    url: SITE_WEBHOOKS_ENDPOINT,
    events: 'delivered, bounced',
    status: DASHBOARD_WEBHOOK_STATUSES.ENABLED,
    lastDelivery: `200 · ${m['homepage.console.sentMinutes']({ count: 2 })}`,
    created: '12 Nov 2026',
  },
  {
    id: 'wh_02',
    url: 'https://api.example.org/events/email',
    events: 'opened, clicked',
    status: DASHBOARD_WEBHOOK_STATUSES.ENABLED,
    lastDelivery: `200 · ${m['homepage.console.sentHour']()}`,
    created: '14 Nov 2026',
  },
  {
    id: 'wh_03',
    url: 'https://ops.example.net/alerts',
    events: 'bounced, complained, failed',
    status: DASHBOARD_WEBHOOK_STATUSES.ENABLED,
    lastDelivery: `503 · ${m['homepage.console.sentHours']({ count: 3 })}`,
    created: '20 Nov 2026',
  },
  {
    id: 'wh_04',
    url: 'https://example.com/hooks/inbound',
    events: 'received',
    status: DASHBOARD_WEBHOOK_STATUSES.DISABLED,
    lastDelivery: m['site.webhooks.never'](),
    created: '21 Nov 2026',
  },
]

export const SITE_WEBHOOKS_DELIVERIES = (): DashboardDeliveryRow[] => [
  {
    id: 'evt_31:wh_01',
    event: DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELIVERED,
    state: DASHBOARD_DELIVERY_STATES.DELIVERED,
    answer: '200',
    attempts: 1,
    when: m['homepage.send.now'](),
  },
  {
    id: 'evt_30:wh_01',
    event: DASHBOARD_WEBHOOK_EVENTS.EMAIL_BOUNCED,
    state: DASHBOARD_DELIVERY_STATES.PENDING,
    answer: '503',
    attempts: 2,
    when: m['homepage.console.sentMinutes']({ count: 2 }),
  },
  {
    id: 'evt_29:wh_01',
    event: DASHBOARD_WEBHOOK_EVENTS.EMAIL_SENT,
    state: DASHBOARD_DELIVERY_STATES.DELIVERED,
    answer: '200',
    attempts: 1,
    when: m['homepage.console.sentMinutes']({ count: 14 }),
  },
  {
    id: 'evt_22:wh_01',
    event: DASHBOARD_WEBHOOK_EVENTS.EMAIL_COMPLAINED,
    state: DASHBOARD_DELIVERY_STATES.FAILED,
    answer: DASHBOARD_WEBHOOK_UNREACHED,
    attempts: SITE_WEBHOOKS_TRIES,
    when: m['homepage.console.sentYesterday'](),
  },
]

export const SITE_WEBHOOKS_LIMITS: HomepageFact[] = [
  {
    id: 'events',
    icon: Stack,
    title: () => m['site.webhooks.limitEventsTitle']({ count: SITE_WEBHOOKS_EVENT_COUNT }),
    line: () => m['site.webhooks.limitEventsLine'](),
  },
  {
    id: 'answer',
    icon: Timer,
    title: () => m['site.webhooks.limitAnswerTitle']({ count: SITE_WEBHOOKS_TIMEOUT_SECONDS }),
    line: () => m['site.webhooks.limitAnswerLine'](),
  },
  {
    id: 'tries',
    icon: ArrowsClockwise,
    title: () => m['site.webhooks.limitTriesTitle']({ count: SITE_WEBHOOKS_TRIES }),
    line: () => m['site.webhooks.limitTriesLine'](),
  },
  {
    id: 'kept',
    icon: CalendarBlank,
    title: () => m['site.webhooks.limitKeptTitle']({ count: SITE_WEBHOOKS_KEPT_DAYS }),
    line: () => m['site.webhooks.limitKeptLine'](),
  },
]

export const SITE_WEBHOOKS_SIGNATURE_FACTS: HomepageFact[] = [
  {
    id: 'signed',
    icon: Signature,
    title: () => m['site.webhooks.signedTitle'](),
    line: () => m['site.webhooks.signedLine'](),
  },
  {
    id: 'fresh',
    icon: ClockCountdown,
    title: () => m['site.webhooks.freshTitle'](),
    line: () => m['site.webhooks.freshLine']({ count: SITE_WEBHOOKS_FRESH_MINUTES }),
  },
  {
    id: 'once',
    icon: Key,
    title: () => m['site.webhooks.onceTitle'](),
    line: () => m['site.webhooks.onceLine'](),
  },
  {
    id: 'sample',
    icon: TestTube,
    title: () => m['site.webhooks.sampleTitle'](),
    line: () => m['site.webhooks.sampleLine'](),
  },
]

export const SITE_WEBHOOKS_RETRY_FACTS: HomepageFact[] = [
  {
    id: 'redirect',
    icon: ArrowsSplit,
    title: () => m['site.webhooks.redirectTitle'](),
    line: () => m['site.webhooks.redirectLine'](),
  },
  {
    id: 'same',
    icon: Fingerprint,
    title: () => m['site.webhooks.sameTitle'](),
    line: () => m['site.webhooks.sameLine'](),
  },
  {
    id: 'kept',
    icon: CalendarBlank,
    title: () => m['site.webhooks.keptTitle']({ count: SITE_WEBHOOKS_KEPT_DAYS }),
    line: () => m['site.webhooks.keptLine'](),
  },
  {
    id: 'test',
    icon: PaperPlaneTilt,
    title: () => m['site.webhooks.testTitle'](),
    line: () => m['site.webhooks.testLine'](),
  },
]

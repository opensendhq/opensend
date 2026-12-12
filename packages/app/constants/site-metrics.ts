import { DASHBOARD_LIVE_MS } from '@/constants/dashboard-live'
import {
  DESIGN_SYSTEM_METRICS_ALL,
  DESIGN_SYSTEM_METRICS_DOMAINS,
  DESIGN_SYSTEM_METRICS_EVENT_LIST,
  DESIGN_SYSTEM_METRICS_EVENTS,
} from '@/constants/design-system-metrics'
import { HOMEPAGE_EVENT_LABELS } from '@/constants/homepage-console'
import { designSystemMetricsViewOf } from '@/lib/design-system-metrics'
import type { DesignSystemMetricsView } from '@/types/interfaces/design-system-metrics'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type { SiteMetricsSteps } from '@/types/interfaces/site-metrics'
import {
  CalendarBlank,
  CalendarDots,
  ChartLine,
  CheckCircle,
  CursorClick,
  EnvelopeOpen,
  Globe,
  ListNumbers,
  Percent,
  Prohibit,
  Pulse,
  Sigma,
  Sun,
} from '@phosphor-icons/react'
import { DASHBOARD_METRIC_EVENTS } from '@repo/api/constants/dashboard-sets'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import { valuesOf } from '@repo/api/constants/sets'
import type { TimeRange } from '@repo/api/types/types/ranges'
import { m } from '@repo/messages/paraglide/messages'
import { TIME_RANGE_LABELS } from '@repo/ui/constants/analytics'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { SegmentedTabItem } from '@repo/ui/types/types/ui'

export const SITE_METRICS_STEP_IDS: SiteMetricsSteps = {
  DOMAIN: 'domain',
  EVENT: 'event',
  PERIOD: 'period',
}

export const SITE_METRICS_DEFAULT_RANGE: TimeRange = TIME_RANGES.MONTH

export const SITE_METRICS_CYCLE_MS: number = 5600

export const SITE_METRICS_CHART_HEIGHT: number = 240

export const SITE_METRICS_STEP_CHART_HEIGHT: number = 210

export const SITE_METRICS_MS_PER_SECOND: number = 1000

export const SITE_METRICS_EVENT: string = DESIGN_SYSTEM_METRICS_EVENTS.BOUNCED

export const SITE_METRICS_DOMAIN: string =
  DESIGN_SYSTEM_METRICS_DOMAINS.at(1)?.id ?? DESIGN_SYSTEM_METRICS_ALL

export const SITE_METRICS_TILES_CLASS: string = 'grid gap-4 sm:grid-cols-2'

export const SITE_METRICS_TILES_WIDE_CLASS: string = 'grid gap-4 sm:grid-cols-2 xl:grid-cols-4'

export const siteMetricsEventLabel = (id: string): string => {
  const event = DESIGN_SYSTEM_METRICS_EVENT_LIST.find((entry) => entry.id === id)
  return event ? HOMEPAGE_EVENT_LABELS[event.id]() : id
}

export const siteMetricsDomainName = (id: string): string =>
  DESIGN_SYSTEM_METRICS_DOMAINS.find((domain) => domain.id === id)?.name ?? id

export const siteMetricsView = (
  range: TimeRange,
  domain: string,
  event: string,
): DesignSystemMetricsView => {
  const view = designSystemMetricsViewOf(range, domain, event)
  return {
    ...view,
    series: view.series.map((entry) => ({ ...entry, label: siteMetricsEventLabel(entry.id) })),
  }
}

export const SITE_METRICS_PERIOD_TABS = (): SegmentedTabItem<TimeRange>[] => [
  {
    value: TIME_RANGES.MONTH,
    label: TIME_RANGE_LABELS()[TIME_RANGES.MONTH],
    icon: CalendarDots,
  },
  {
    value: TIME_RANGES.WEEK,
    label: TIME_RANGE_LABELS()[TIME_RANGES.WEEK],
    icon: CalendarBlank,
  },
]

export const SITE_METRICS_FACTS: HomepageFact[] = [
  {
    id: 'counts',
    icon: ListNumbers,
    title: () =>
      m['site.metrics.countsTitle']({ count: valuesOf(DASHBOARD_METRIC_EVENTS).length }),
    line: () => m['site.metrics.countsLine'](),
  },
  {
    id: 'rates',
    icon: Percent,
    title: () =>
      m['site.metrics.ratesCountTitle']({ count: DESIGN_SYSTEM_METRICS_EVENT_LIST.length }),
    line: () => m['site.metrics.ratesCountLine'](),
  },
  {
    id: 'day',
    icon: Sun,
    title: () => m['site.metrics.dayTitle'](),
    line: () => m['site.metrics.dayLine'](),
  },
  {
    id: 'domain',
    icon: Globe,
    title: () => m['site.metrics.domainTitle'](),
    line: () => m['site.metrics.domainLine'](),
  },
]

export const SITE_METRICS_STEPS: SiteStep[] = [
  {
    id: SITE_METRICS_STEP_IDS.DOMAIN,
    icon: Globe,
    title: () => m['site.metrics.stepDomainTitle'](),
    line: () => m['site.metrics.stepDomainLine'](),
  },
  {
    id: SITE_METRICS_STEP_IDS.EVENT,
    icon: Pulse,
    title: () => m['site.metrics.stepEventTitle'](),
    line: () => m['site.metrics.stepEventLine'](),
  },
  {
    id: SITE_METRICS_STEP_IDS.PERIOD,
    icon: CalendarBlank,
    title: () => m['site.metrics.stepPeriodTitle'](),
    line: () => m['site.metrics.stepPeriodLine'](),
  },
]

export const SITE_METRICS_RATE_FACTS: HomepageFact[] = [
  {
    id: 'delivered',
    icon: CheckCircle,
    title: () => m['site.metrics.deliveredTitle'](),
    line: () => m['site.metrics.deliveredLine'](),
  },
  {
    id: 'opened',
    icon: EnvelopeOpen,
    title: () => m['site.metrics.openedTitle'](),
    line: () => m['site.metrics.openedLine'](),
  },
  {
    id: 'clicked',
    icon: CursorClick,
    title: () => m['site.metrics.clickedTitle'](),
    line: () => m['site.metrics.clickedLine'](),
  },
  {
    id: 'bounced',
    icon: Prohibit,
    title: () => m['site.metrics.bouncedTitle'](),
    line: () => m['site.metrics.bouncedLine'](),
  },
]

export const SITE_METRICS_API_FACTS: HomepageFact[] = [
  {
    id: 'totals',
    icon: Sigma,
    title: () => m['site.metrics.totalsTitle'](),
    line: () => m['site.metrics.totalsLine'](),
  },
  {
    id: 'rates',
    icon: Percent,
    title: () => m['site.metrics.fractionsTitle'](),
    line: () => m['site.metrics.fractionsLine'](),
  },
  {
    id: 'days',
    icon: ChartLine,
    title: () => m['site.metrics.daysTitle'](),
    line: () => m['site.metrics.daysLine'](),
  },
  {
    id: 'domains',
    icon: Globe,
    title: () => m['site.metrics.domainsFactTitle'](),
    line: () => m['site.metrics.domainsFactLine'](),
  },
]

export const SITE_METRICS_QUESTIONS = (): FaqEntry[] => [
  { q: m['site.metrics.trackedQ'](), a: m['site.metrics.trackedA']() },
  { q: m['site.metrics.zoneQ'](), a: m['site.metrics.zoneA']() },
  { q: m['site.metrics.backQ'](), a: m['site.metrics.backA']() },
  {
    q: m['site.metrics.freshQ'](),
    a: m['site.metrics.freshA']({ count: DASHBOARD_LIVE_MS.SLOW / SITE_METRICS_MS_PER_SECOND }),
  },
  { q: m['site.metrics.ownQ'](), a: m['site.metrics.ownA']() },
  { q: m['site.metrics.whoQ'](), a: m['site.metrics.whoA']() },
]

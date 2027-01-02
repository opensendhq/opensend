import { SiteBroadcastsReport } from '@/components/site/pages/site-broadcasts-report'
import { SiteInboundLive } from '@/components/site/pages/site-inbound-live'
import { SiteSuppressionsList } from '@/components/site/pages/site-suppressions-list'
import { SiteTransactionalLive } from '@/components/site/pages/site-transactional-live'
import { SiteTransactionalReason } from '@/components/site/pages/site-transactional-reason'
import { HOMEPAGE_SITE_LINKS } from '@/constants/homepage-features'
import { siteSendingWayOf } from '@/constants/site-sending'
import { dashboardDay } from '@/lib/dashboard-format'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteSignpost } from '@/types/interfaces/site-signposts'
import type {
  SiteWayFeatures,
  SiteWayGlanceValues,
  SiteWayPartHead,
  SiteWayPartIds,
  SiteWayRow,
  SiteWaySource,
  SiteWayStep,
  SiteWayStepHead,
  SiteWayStepIds,
} from '@/types/interfaces/site-way'
import type { SiteSendingWayId } from '@/types/types/site-sending'
import type { SiteWayFeature, SiteWayPartId, SiteWayStepId } from '@/types/types/site-way'
import {
  ChartLine,
  Clock,
  CursorClick,
  DownloadSimple,
  FlowArrow,
  Globe,
  Layout,
  ListChecks,
  ListMagnifyingGlass,
  MapPin,
  Megaphone,
  PaperPlaneTilt,
  Prohibit,
  Pulse,
  RocketLaunch,
  Tray,
  TrayArrowDown,
  UsersThree,
  WarningCircle,
  WebhooksLogo,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import { APP_NAME } from '@repo/api/constants/app-config'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { ComponentType } from 'react'

export const SITE_WAY_STEP_IDS: SiteWayStepIds = {
  SENT: 'sent',
  REASON: 'reason',
  RECEIVED: 'received',
  STOPPED: 'stopped',
  BROADCAST: 'broadcast',
}

export const SITE_WAY_PART_IDS: SiteWayPartIds = {
  DELIVERY: 'delivery',
  RECORDS: 'records',
  EVENTS: 'events',
  RECEIVING: 'receiving',
  TRACKING: 'tracking',
  SCHEDULED: 'scheduled',
  SUPPRESSIONS: 'suppressions',
  ADDRESS: 'address',
}

export const SITE_WAY_STEPS: Record<SiteWayStepId, SiteWayStepHead> = {
  [SITE_WAY_STEP_IDS.SENT]: {
    icon: PaperPlaneTilt,
    title: () => m['site.way.stepSentTitle'](),
    figure: SiteTransactionalLive,
  },
  [SITE_WAY_STEP_IDS.REASON]: {
    icon: WarningCircle,
    title: () => m['site.way.stepReasonTitle'](),
    figure: SiteTransactionalReason,
  },
  [SITE_WAY_STEP_IDS.RECEIVED]: {
    icon: TrayArrowDown,
    title: () => m['site.way.stepReceivedTitle'](),
    figure: SiteInboundLive,
  },
  [SITE_WAY_STEP_IDS.STOPPED]: {
    icon: Prohibit,
    title: () => m['site.way.stepStoppedTitle'](),
    figure: SiteSuppressionsList,
  },
  [SITE_WAY_STEP_IDS.BROADCAST]: {
    icon: Megaphone,
    title: () => m['site.way.stepBroadcastTitle'](),
    figure: SiteBroadcastsReport,
  },
}

export const SITE_WAY_PARTS: Record<SiteWayPartId, SiteWayPartHead> = {
  [SITE_WAY_PART_IDS.DELIVERY]: {
    icon: PaperPlaneTilt,
    title: () => m['site.way.partDeliveryTitle'](),
  },
  [SITE_WAY_PART_IDS.RECORDS]: { icon: Globe, title: () => m['site.way.partRecordsTitle']() },
  [SITE_WAY_PART_IDS.EVENTS]: { icon: Pulse, title: () => m['site.way.partEventsTitle']() },
  [SITE_WAY_PART_IDS.RECEIVING]: {
    icon: TrayArrowDown,
    title: () => m['site.way.partReceivingTitle'](),
  },
  [SITE_WAY_PART_IDS.TRACKING]: {
    icon: CursorClick,
    title: () => m['site.way.partTrackingTitle'](),
  },
  [SITE_WAY_PART_IDS.SCHEDULED]: { icon: Clock, title: () => m['site.way.partScheduledTitle']() },
  [SITE_WAY_PART_IDS.SUPPRESSIONS]: {
    icon: Prohibit,
    title: () => m['site.way.partSuppressionsTitle'](),
  },
  [SITE_WAY_PART_IDS.ADDRESS]: { icon: MapPin, title: () => m['site.way.partAddressTitle']() },
}

export const SITE_WAY_FEATURES: SiteWayFeatures = {
  EMAIL_API: 'email-api',
  TEMPLATES: 'templates',
  INBOXES: 'inboxes',
  WEBHOOKS: 'webhooks',
  BROADCASTS: 'broadcasts',
  AUDIENCES: 'audiences',
  AUTOMATIONS: 'automations',
  DOMAINS: 'domains',
  METRICS: 'metrics',
  LOGS: 'logs',
}

export const SITE_WAY_FEATURE_ICONS: Record<SiteWayFeature, Icon> = {
  [SITE_WAY_FEATURES.EMAIL_API]: PaperPlaneTilt,
  [SITE_WAY_FEATURES.TEMPLATES]: Layout,
  [SITE_WAY_FEATURES.INBOXES]: Tray,
  [SITE_WAY_FEATURES.WEBHOOKS]: WebhooksLogo,
  [SITE_WAY_FEATURES.BROADCASTS]: Megaphone,
  [SITE_WAY_FEATURES.AUDIENCES]: UsersThree,
  [SITE_WAY_FEATURES.AUTOMATIONS]: FlowArrow,
  [SITE_WAY_FEATURES.DOMAINS]: Globe,
  [SITE_WAY_FEATURES.METRICS]: ChartLine,
  [SITE_WAY_FEATURES.LOGS]: ListMagnifyingGlass,
}

export const siteWayStep = (
  id: SiteWayStepId,
  line: () => string,
  figure?: ComponentType,
): SiteWayStep => ({
  id,
  line,
  ...SITE_WAY_STEPS[id],
  figure: figure ?? SITE_WAY_STEPS[id].figure,
})

export const siteWayPart = (id: SiteWayPartId, line: () => string): HomepageFact => ({
  id,
  line,
  ...SITE_WAY_PARTS[id],
})

export const siteWayGlance = (id: SiteSendingWayId, values: SiteWayGlanceValues): SiteWayRow[] => [
  { id: 'sends', label: () => m['site.way.glanceSends'](), value: values.sends },
  { id: 'receives', label: () => m['site.way.glanceReceives'](), value: values.receives },
  { id: 'records', label: () => m['site.way.glanceRecords'](), value: values.records },
  { id: 'tracking', label: () => m['site.way.glanceTracking'](), value: values.tracking },
  { id: 'needs', label: () => m['site.way.glanceNeeds'](), value: values.needs },
  { id: 'bill', label: () => m['site.way.glanceBill'](), value: values.bill },
  {
    id: 'since',
    label: () => m['site.way.glanceSince'](),
    value: () => m['site.way.glanceVersion']({ version: siteSendingWayOf(id)?.since ?? '' }),
  },
]

export const siteWayPath = (connect: HomepageFact, domain: HomepageFact): HomepageFact[] => [
  {
    id: 'install',
    icon: DownloadSimple,
    title: () => m['site.way.startInstallTitle'](),
    line: () => m['site.way.startInstallLine'](),
  },
  connect,
  domain,
  {
    id: 'send',
    icon: RocketLaunch,
    title: () => m['site.way.startSendTitle'](),
    line: () => m['site.way.startSendLine'](),
  },
]

export const siteWayDomain = (title: () => string, line: () => string): HomepageFact => ({
  id: 'domain',
  icon: ListChecks,
  title,
  line,
})

export const siteWaySignposts = (ids: SiteWayFeature[]): SiteSignpost[] =>
  ids.flatMap((id) =>
    HOMEPAGE_SITE_LINKS.filter((link) => link.id === id)
      .slice(0, 1)
      .map((link) => ({
        ...link,
        icon: SITE_WAY_FEATURE_ICONS[id],
        label: () => m['homepage.menu.features'](),
        action: () => m['site.marketing.moreAction'](),
      })),
  )

export const siteWayHosted = (): FaqEntry => ({
  q: m['site.way.questionHosted'](),
  a: m['site.way.answerHosted']({ platform: APP_NAME }),
})

export const siteWayMadeBy = (company: string, name: string): FaqEntry => ({
  q: m['site.way.questionPart']({ product: PRODUCT_NAME, company }),
  a: m['site.way.answerPart']({ product: PRODUCT_NAME, company, name }),
})

export const siteWaySource = (
  company: string,
  checked: string,
  url: string,
  link: () => string,
): SiteWaySource => ({
  line: () => m['site.way.sourceLine']({ company, date: dashboardDay(checked) }),
  link,
  url,
})

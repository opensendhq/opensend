import { getLocale } from '@repo/messages/paraglide/runtime'
import {
  DASHBOARD_BROADCAST_CHUNK,
  DASHBOARD_EMAIL_KEY,
  DASHBOARD_EMAIL_SLOT,
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_FIRST_NAME_SLOT,
  DASHBOARD_LAST_NAME_KEY,
  DASHBOARD_LAST_NAME_SLOT,
  DASHBOARD_UNSUBSCRIBE_HEADER,
  DASHBOARD_UNSUBSCRIBE_KEY,
  DASHBOARD_UNSUBSCRIBE_SLOT,
} from '@repo/api/constants/dashboard-broadcasts'
import {
  BracketsCurly,
  CalendarBlank,
  CheckCircle,
  Copy,
  CursorClick,
  EnvelopeSimple,
  Flask,
  IdentificationCard,
  LinkSimple,
  NotePencil,
  PaperPlaneTilt,
  PencilSimpleLine,
  Prohibit,
  SlidersHorizontal,
  Stack,
  UserCircle,
  UserCircleDashed,
  UsersThree,
} from '@phosphor-icons/react'
import type {
  SiteBroadcastsReaderEntry,
  SiteBroadcastsReaders,
  SiteBroadcastsSteps,
} from '@/types/interfaces/site-broadcasts'
import {
  DASHBOARD_CONTACT_PROPERTIES_MAX,
  DASHBOARD_TEST_SUBJECT,
} from '@repo/api/constants/dashboard-automations'
import {
  DASHBOARD_BROADCAST_COLUMNS,
  DASHBOARD_BROADCAST_UNSCHEDULED,
} from '@/constants/dashboard-broadcast-lists'
import {
  HOMEPAGE_BROADCAST_NAME,
  HOMEPAGE_BROADCAST_RECIPIENTS,
  HOMEPAGE_SEND_SENDER,
} from '@/constants/homepage'
import { DASHBOARD_BROADCAST_STATUSES } from '@repo/api/constants/dashboard-sets'
import type { DashboardBroadcast } from '@/types/interfaces/dashboard-lists'
import type { DataColumn, SegmentedTabItem } from '@repo/ui/types/types/ui'
import type { SiteBroadcastsReader } from '@/types/types/site-broadcasts'
import { DASHBOARD_RECIPIENTS_MAX } from '@repo/api/constants/dashboard'
import type { DashboardApiBroadcast } from '@/types/types/dashboard-api'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import { dashboardDay, dashboardMoment } from '@/lib/dashboard-format'
import { DOCS_RESOURCES } from '@/constants/docs-resources.generated'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import { APP_NAME } from '@repo/api/constants/app-config'
import type { SiteStep } from '@/types/interfaces/site'
import { m } from '@repo/messages/paraglide/messages'
import { SITE_MS_PER_DAY } from '@/constants/site'

export const SITE_BROADCASTS_RESOURCES: string[] = ['broadcasts']

export const SITE_BROADCASTS_METHOD_COUNT: number = DOCS_RESOURCES.filter((resource) =>
  SITE_BROADCASTS_RESOURCES.includes(resource.id),
).reduce((count, resource) => count + resource.methods.length, 0)

export const SITE_BROADCASTS_TEST_MARK: string = DASHBOARD_TEST_SUBJECT.trim()

export const SITE_BROADCASTS_STEP_IDS: SiteBroadcastsSteps = {
  DRAFT: 'draft',
  TEST: 'test',
  SEND: 'send',
  CHANGE: 'change',
  AGAIN: 'again',
}

export const SITE_BROADCASTS_LIMITS: HomepageFact[] = [
  {
    id: 'chunk',
    icon: Stack,
    title: () => m['site.broadcasts.chunkTitle']({ count: DASHBOARD_BROADCAST_CHUNK }),
    line: () => m['site.broadcasts.chunkLine'](),
  },
  {
    id: 'test',
    icon: Flask,
    title: () => m['site.broadcasts.testTitle']({ count: DASHBOARD_RECIPIENTS_MAX }),
    line: () => m['site.broadcasts.testLine'](),
  },
  {
    id: 'values',
    icon: SlidersHorizontal,
    title: () => m['site.broadcasts.valuesTitle']({ count: DASHBOARD_CONTACT_PROPERTIES_MAX }),
    line: () => m['site.broadcasts.valuesLine'](),
  },
  {
    id: 'methods',
    icon: BracketsCurly,
    title: () => m['site.broadcasts.methodsTitle']({ count: SITE_BROADCASTS_METHOD_COUNT }),
    line: () => m['site.broadcasts.methodsLine'](),
  },
]

export const SITE_BROADCASTS_STEPS: SiteStep[] = [
  {
    id: SITE_BROADCASTS_STEP_IDS.DRAFT,
    icon: NotePencil,
    title: () => m['site.broadcasts.stepDraftTitle'](),
    line: () => m['site.broadcasts.stepDraftLine'](),
  },
  {
    id: SITE_BROADCASTS_STEP_IDS.TEST,
    icon: Flask,
    title: () => m['site.broadcasts.stepTestTitle'](),
    line: () =>
      m['site.broadcasts.stepTestLine']({
        count: DASHBOARD_RECIPIENTS_MAX,
        mark: SITE_BROADCASTS_TEST_MARK,
      }),
  },
  {
    id: SITE_BROADCASTS_STEP_IDS.SEND,
    icon: PaperPlaneTilt,
    title: () => m['site.broadcasts.stepSendTitle'](),
    line: () => m['site.broadcasts.stepSendLine'](),
  },
  {
    id: SITE_BROADCASTS_STEP_IDS.CHANGE,
    icon: PencilSimpleLine,
    title: () => m['site.broadcasts.stepChangeTitle'](),
    line: () => m['site.broadcasts.stepChangeLine'](),
  },
  {
    id: SITE_BROADCASTS_STEP_IDS.AGAIN,
    icon: Copy,
    title: () => m['site.broadcasts.stepAgainTitle'](),
    line: () => m['site.broadcasts.stepAgainLine'](),
  },
]

export const SITE_BROADCASTS_READER_IDS: SiteBroadcastsReaders = {
  ADA: 'ada',
  GRACE: 'grace',
}

export const SITE_BROADCASTS_READER_ORDER: SiteBroadcastsReader[] = [
  SITE_BROADCASTS_READER_IDS.ADA,
  SITE_BROADCASTS_READER_IDS.GRACE,
]

export const SITE_BROADCASTS_READER_MS: number = 5600

export const SITE_BROADCASTS_PROPERTY: string = 'plan'

export const SITE_BROADCASTS_PROPERTY_SLOT: string = `{{${SITE_BROADCASTS_PROPERTY}}}`

export const SITE_BROADCASTS_PLAN: string = 'pro'

export const SITE_BROADCASTS_SAMPLE_LINK: string = 'https://example.com/unsubscribe'

export const SITE_BROADCASTS_FALLBACKS: Record<string, string> = {
  [SITE_BROADCASTS_PROPERTY]: 'free',
}

export const SITE_BROADCASTS_READERS: Record<SiteBroadcastsReader, SiteBroadcastsReaderEntry> = {
  [SITE_BROADCASTS_READER_IDS.ADA]: {
    id: SITE_BROADCASTS_READER_IDS.ADA,
    name: 'Ada',
    plan: SITE_BROADCASTS_PLAN,
    values: {
      [DASHBOARD_FIRST_NAME_KEY]: 'Ada',
      [DASHBOARD_LAST_NAME_KEY]: 'Lovelace',
      [DASHBOARD_EMAIL_KEY]: 'ada@example.com',
      [DASHBOARD_UNSUBSCRIBE_KEY]: SITE_BROADCASTS_SAMPLE_LINK,
      [SITE_BROADCASTS_PROPERTY]: SITE_BROADCASTS_PLAN,
    },
  },
  [SITE_BROADCASTS_READER_IDS.GRACE]: {
    id: SITE_BROADCASTS_READER_IDS.GRACE,
    name: 'Grace',
    plan: null,
    values: {
      [DASHBOARD_FIRST_NAME_KEY]: 'Grace',
      [DASHBOARD_LAST_NAME_KEY]: 'Hopper',
      [DASHBOARD_EMAIL_KEY]: 'grace@example.com',
      [DASHBOARD_UNSUBSCRIBE_KEY]: SITE_BROADCASTS_SAMPLE_LINK,
    },
  },
}

export const SITE_BROADCASTS_READER_TABS = (): SegmentedTabItem<SiteBroadcastsReader>[] =>
  SITE_BROADCASTS_READER_ORDER.map((id) => {
    const reader = SITE_BROADCASTS_READERS[id]
    return {
      value: id,
      label: reader.plan
        ? m['site.broadcasts.readerSet']({ name: reader.name, plan: reader.plan })
        : m['site.broadcasts.readerUnset']({ name: reader.name }),
      icon: reader.plan ? UserCircle : UserCircleDashed,
    }
  })

export const SITE_BROADCASTS_FROM: string = `${HOMEPAGE_SEND_SENDER} <news@mail.example.com>`

export const SITE_BROADCASTS_SUBJECT: string = `Launch week starts on Monday, ${DASHBOARD_FIRST_NAME_SLOT}`

export const SITE_BROADCASTS_HTML: string = [
  '<h1>Launch week starts on Monday</h1>',
  `<p>Hello ${DASHBOARD_FIRST_NAME_SLOT},</p>`,
  `<p>You are on the ${SITE_BROADCASTS_PROPERTY_SLOT} plan.</p>`,
  '<p>Here is what is new for you.</p>',
].join('\n')

export const SITE_BROADCASTS_STAGE_CLASS: string =
  'grid min-w-0 gap-x-6 gap-y-8 p-4 pt-14 sm:p-10 sm:pt-14 lg:grid-cols-2'

export const SITE_BROADCASTS_COLUMN_CLASS: string = 'grid min-w-0 content-start gap-4'

export const SITE_BROADCASTS_EDITOR_CLASS: string =
  'bg-card rounded-surface shadow-raised h-[16rem] border lg:h-[30rem]'

export const SITE_BROADCASTS_PREVIEW_CLASS: string =
  'bg-card rounded-surface shadow-raised flex h-[30rem] flex-col overflow-hidden border'

export const SITE_BROADCASTS_TABLE_CLASS: string = 'rounded-none border-0'

export const SITE_BROADCASTS_COLUMN_IDS: string[] = ['name', 'status', 'recipients', 'delivered']

export const SITE_BROADCASTS_COLUMNS = (): DataColumn<DashboardBroadcast>[] =>
  DASHBOARD_BROADCAST_COLUMNS().filter((column) => SITE_BROADCASTS_COLUMN_IDS.includes(column.id))

export const SITE_BROADCASTS_SLOTS: HomepageFact[] = [
  {
    id: 'names',
    icon: IdentificationCard,
    title: () => m['site.broadcasts.slotNamesLabel'](),
    line: () =>
      m['site.broadcasts.slotNamesLine']({
        first: DASHBOARD_FIRST_NAME_SLOT,
        last: DASHBOARD_LAST_NAME_SLOT,
        email: DASHBOARD_EMAIL_SLOT,
      }),
  },
  {
    id: 'property',
    icon: SlidersHorizontal,
    title: () => m['site.broadcasts.slotPropertyLabel'](),
    line: () => m['site.broadcasts.slotPropertyLine']({ slot: SITE_BROADCASTS_PROPERTY_SLOT }),
  },
  {
    id: 'link',
    icon: LinkSimple,
    title: () => m['site.broadcasts.slotLinkLabel'](),
    line: () => m['site.broadcasts.slotLinkLine']({ slot: DASHBOARD_UNSUBSCRIBE_SLOT }),
  },
  {
    id: 'header',
    icon: CursorClick,
    title: () => m['site.broadcasts.slotHeaderLabel'](),
    line: () => m['site.broadcasts.slotHeaderLine']({ header: DASHBOARD_UNSUBSCRIBE_HEADER }),
  },
]

const momentIn = (days: number): string =>
  new Date(Date.now() + days * SITE_MS_PER_DAY).toISOString()

export const SITE_BROADCASTS_ROWS = (): DashboardBroadcast[] => [
  {
    id: 'bc_07',
    name: 'December product update',
    status: DASHBOARD_BROADCAST_STATUSES.DRAFT,
    audience: 'Newsletter',
    recipients: 12_105,
    delivered: null,
    when: DASHBOARD_BROADCAST_UNSCHEDULED(),
  },
  {
    id: 'bc_06',
    name: 'Holiday support hours',
    status: DASHBOARD_BROADCAST_STATUSES.SCHEDULED,
    audience: 'Product updates',
    recipients: 3845,
    delivered: null,
    when: dashboardMoment(momentIn(2)),
  },
  {
    id: 'bc_05',
    name: HOMEPAGE_BROADCAST_NAME,
    status: DASHBOARD_BROADCAST_STATUSES.SENDING,
    audience: m['homepage.agents.runAudienceValue'](),
    recipients: HOMEPAGE_BROADCAST_RECIPIENTS,
    delivered: null,
    when: dashboardMoment(momentIn(0)),
  },
  {
    id: 'bc_04',
    name: 'November product update',
    status: DASHBOARD_BROADCAST_STATUSES.SENT,
    audience: 'Product updates',
    recipients: 3790,
    delivered: 99.1,
    when: dashboardDay(momentIn(-3)),
  },
  {
    id: 'bc_03',
    name: 'October product update',
    status: DASHBOARD_BROADCAST_STATUSES.SENT,
    audience: 'Newsletter',
    recipients: 11_872,
    delivered: 98.6,
    when: dashboardDay(momentIn(-31)),
  },
]

export const SITE_BROADCASTS_STATUSES: HomepageFact[] = [
  {
    id: DASHBOARD_BROADCAST_STATUSES.DRAFT,
    icon: NotePencil,
    title: () => m['site.broadcasts.draftTitle'](),
    line: () => m['site.broadcasts.draftLine'](),
  },
  {
    id: DASHBOARD_BROADCAST_STATUSES.SCHEDULED,
    icon: CalendarBlank,
    title: () => m['site.broadcasts.scheduledTitle'](),
    line: () => m['site.broadcasts.scheduledLine'](),
  },
  {
    id: DASHBOARD_BROADCAST_STATUSES.SENDING,
    icon: PaperPlaneTilt,
    title: () => m['site.broadcasts.sendingTitle'](),
    line: () => m['site.broadcasts.sendingLine']({ count: DASHBOARD_BROADCAST_CHUNK }),
  },
  {
    id: DASHBOARD_BROADCAST_STATUSES.SENT,
    icon: CheckCircle,
    title: () => m['site.broadcasts.sentTitle'](),
    line: () => m['site.broadcasts.sentLine'](),
  },
]

export const SITE_BROADCASTS_COUNTS: HomepageFact[] = [
  {
    id: 'recipients',
    icon: UsersThree,
    title: () => m['site.broadcasts.countForTitle'](),
    line: () => m['site.broadcasts.countForLine'](),
  },
  {
    id: 'delivered',
    icon: CheckCircle,
    title: () => m['site.broadcasts.countDeliveredTitle'](),
    line: () => m['site.broadcasts.countDeliveredLine'](),
  },
  {
    id: 'failed',
    icon: Prohibit,
    title: () => m['site.broadcasts.countFailedTitle'](),
    line: () => m['site.broadcasts.countFailedLine']({ platform: APP_NAME }),
  },
  {
    id: 'copy',
    icon: EnvelopeSimple,
    title: () => m['site.broadcasts.countCopyTitle'](),
    line: () => m['site.broadcasts.countCopyLine'](),
  },
]

export const siteBroadcastsReportFacts = (sent: DashboardApiBroadcast): PropertyListItem[] => [
  { id: 'audience', label: m['homepage.broadcasts.audience'](), value: sent.audienceName },
  {
    id: 'recipients',
    label: m['homepage.broadcasts.recipients'](),
    value: sent.recipients.toLocaleString(getLocale()),
  },
  {
    id: 'delivered',
    label: m['homepage.broadcasts.delivered'](),
    value: sent.delivered.toLocaleString(getLocale()),
  },
  { id: 'failed', label: m['homepage.broadcasts.failed'](), value: sent.failed.toLocaleString(getLocale()) },
  {
    id: 'sent',
    label: m['site.broadcasts.reportSent'](),
    value: sent.sentAt ? dashboardDay(sent.sentAt) : '',
  },
  { id: 'id', label: m['site.broadcasts.reportId'](), value: sent.id, mono: true },
]

export const SITE_BROADCASTS_QUESTIONS = (): FaqEntry[] => [
  { q: m['site.broadcasts.whoQ'](), a: m['site.broadcasts.whoA']() },
  { q: m['site.broadcasts.partQ'](), a: m['site.broadcasts.partA']() },
  { q: m['site.broadcasts.linkQ'](), a: m['site.broadcasts.linkA']() },
  { q: m['site.broadcasts.blocksQ'](), a: m['site.broadcasts.blocksA']() },
  { q: m['site.broadcasts.planQ'](), a: m['site.broadcasts.planA']() },
  { q: m['site.broadcasts.agentQ'](), a: m['site.broadcasts.agentA']() },
]

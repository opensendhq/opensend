import {
  DASHBOARD_PEOPLE_COLUMNS,
  DASHBOARD_PROPERTY_COLUMNS,
  DASHBOARD_PROPERTY_TYPE_LABELS,
  DASHBOARD_TOPIC_COLUMNS,
  DASHBOARD_TOPIC_SEEN_LABELS,
  DASHBOARD_TOPIC_START_LABELS,
} from '@/constants/dashboard-people'
import {
  AddressBook,
  AppWindow,
  ArrowsSplit,
  BracketsCurly,
  CheckSquare,
  CursorClick,
  Eye,
  FlowArrow,
  HandPalm,
  PencilSimpleLine,
  SlidersHorizontal,
  Tag,
  TextAa,
  UserPlus,
  UsersThree,
} from '@phosphor-icons/react'
import {
  DASHBOARD_CONTACT_AUDIENCES_MAX,
  DASHBOARD_PROPERTY_TYPES,
  DASHBOARD_TOPIC_CHOICES,
  DASHBOARD_TOPIC_VISIBILITIES,
  DASHBOARD_TOPICS_MAX,
} from '@repo/api/constants/dashboard-people'
import type {
  SiteAudiencesLeaveSteps,
  SiteAudiencesTopic,
  SiteUnsubscribeParts,
} from '@/types/interfaces/site-audiences'
import type { DashboardPropertyItem, DashboardTopicItem } from '@/types/interfaces/dashboard-people'
import type { DashboardAudience, DashboardContact } from '@/types/interfaces/dashboard-lists'
import { DASHBOARD_CONTACT_PROPERTIES_MAX } from '@repo/api/constants/dashboard-automations'
import { DASHBOARD_CONTACT_STATUSES } from '@repo/api/constants/dashboard-sets'
import { DASHBOARD_AUDIENCE_COLUMNS } from '@/constants/dashboard-people-lists'
import type { SiteAudiencesLeaveStep } from '@/types/types/site-audiences'
import { DASHBOARD_EXPORT_MAX_ROWS } from '@/constants/dashboard-export'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import { PRODUCT_API_HOST } from '@repo/api/constants/product-config'
import { SITE_MS_PER_DAY, SITE_SAMPLE_NOW } from '@/constants/site'
import { DASHBOARD_PEOPLE_TABS } from '@/constants/dashboard-tabs'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import { API_PATHS } from '@repo/api/constants/api-paths'
import type { DataColumn } from '@repo/ui/types/types/ui'
import type { SiteStep } from '@/types/interfaces/site'
import { homepageCount } from '@/lib/homepage-pricing'
import { m } from '@repo/messages/paraglide/messages'
import { dashboardDay } from '@/lib/dashboard-format'
import { fillPath } from '@repo/api/constants/paths'

const dayAgo = (days: number): string =>
  dashboardDay(new Date(SITE_SAMPLE_NOW - days * SITE_MS_PER_DAY).toISOString())

const picked = <Row>(columns: DataColumn<Row>[], ids: string[]): DataColumn<Row>[] =>
  columns.filter((column) => ids.includes(column.id))

export const SITE_AUDIENCES_RESOURCES: string[] = [
  'audiences',
  'contacts',
  'contact-properties',
  'topics',
]

export const SITE_AUDIENCES_LIMITS: HomepageFact[] = [
  {
    id: 'audiences',
    icon: UsersThree,
    title: () => m['site.audiences.audiencesTitle']({ count: DASHBOARD_CONTACT_AUDIENCES_MAX }),
    line: () => m['site.audiences.audiencesLine'](),
  },
  {
    id: 'values',
    icon: SlidersHorizontal,
    title: () => m['site.audiences.valuesTitle']({ count: DASHBOARD_CONTACT_PROPERTIES_MAX }),
    line: () => m['site.audiences.valuesLine'](),
  },
  {
    id: 'topics',
    icon: Tag,
    title: () => m['site.audiences.topicsTitle']({ count: DASHBOARD_TOPICS_MAX }),
    line: () => m['site.audiences.topicsLine'](),
  },
  {
    id: 'once',
    icon: AddressBook,
    title: () => m['site.audiences.onceTitle'](),
    line: () => m['site.audiences.onceLine'](),
  },
]

export const SITE_AUDIENCES_TABS: SiteStep[] = [
  {
    id: DASHBOARD_PEOPLE_TABS.AUDIENCES,
    icon: UsersThree,
    title: () => m['site.audiences.tabAudiencesTitle'](),
    line: () => m['site.audiences.tabAudiencesLine'](),
  },
  {
    id: DASHBOARD_PEOPLE_TABS.CONTACTS,
    icon: AddressBook,
    title: () => m['site.audiences.tabContactsTitle'](),
    line: () => m['site.audiences.tabContactsLine'](),
  },
  {
    id: DASHBOARD_PEOPLE_TABS.TOPICS,
    icon: Tag,
    title: () => m['site.audiences.tabTopicsTitle'](),
    line: () => m['site.audiences.tabTopicsLine'](),
  },
  {
    id: DASHBOARD_PEOPLE_TABS.PROPERTIES,
    icon: SlidersHorizontal,
    title: () => m['site.audiences.tabPropertiesTitle'](),
    line: () => m['site.audiences.tabPropertiesLine'](),
  },
]

export const SITE_AUDIENCES_TABLE_CLASS: string = 'rounded-none border-0'

export const SITE_AUDIENCES_AUDIENCE_IDS: string[] = [
  'name',
  'contacts',
  'subscribed',
  'unsubscribed',
]

export const SITE_AUDIENCES_CONTACT_IDS: string[] = ['email', 'name', 'status', 'audiences']

export const SITE_AUDIENCES_TOPIC_IDS: string[] = ['name', 'start', 'seen']

export const SITE_AUDIENCES_AUDIENCE_COLUMNS = (): DataColumn<DashboardAudience>[] =>
  picked(DASHBOARD_AUDIENCE_COLUMNS(), SITE_AUDIENCES_AUDIENCE_IDS)

export const SITE_AUDIENCES_CONTACT_COLUMNS = (): DataColumn<DashboardContact>[] =>
  picked(DASHBOARD_PEOPLE_COLUMNS(), SITE_AUDIENCES_CONTACT_IDS)

export const SITE_AUDIENCES_TOPIC_COLUMNS = (): DataColumn<DashboardTopicItem>[] =>
  picked(DASHBOARD_TOPIC_COLUMNS(), SITE_AUDIENCES_TOPIC_IDS)

export const SITE_AUDIENCES_PROPERTY_COLUMNS = (): DataColumn<DashboardPropertyItem>[] =>
  DASHBOARD_PROPERTY_COLUMNS()

export const SITE_AUDIENCES_AUDIENCE_ROWS: DashboardAudience[] = [
  {
    id: 'aud_01',
    name: 'Newsletter',
    contacts: 12_480,
    subscribed: 12_105,
    unsubscribed: 375,
    day: '2026-03-02',
  },
  {
    id: 'aud_02',
    name: 'Product updates',
    contacts: 3912,
    subscribed: 3845,
    unsubscribed: 67,
    day: '2026-05-18',
  },
  {
    id: 'aud_03',
    name: 'Beta list',
    contacts: 1050,
    subscribed: 1034,
    unsubscribed: 16,
    day: '2026-09-07',
  },
  {
    id: 'aud_04',
    name: 'Early access',
    contacts: 240,
    subscribed: 236,
    unsubscribed: 4,
    day: '2026-11-11',
  },
]

export const SITE_AUDIENCES_CONTACT_EMAIL: string = 'ada@example.com'

export const SITE_AUDIENCES_CONTACT_ROWS = (): DashboardContact[] => [
  {
    id: 'con_01',
    email: SITE_AUDIENCES_CONTACT_EMAIL,
    name: 'Ada Lovelace',
    status: DASHBOARD_CONTACT_STATUSES.SUBSCRIBED,
    audiences: 2,
    added: dayAgo(41),
  },
  {
    id: 'con_02',
    email: 'grace@example.com',
    name: 'Grace Hopper',
    status: DASHBOARD_CONTACT_STATUSES.SUBSCRIBED,
    audiences: 1,
    added: dayAgo(33),
  },
  {
    id: 'con_03',
    email: 'margaret@example.net',
    name: 'Margaret Hamilton',
    status: DASHBOARD_CONTACT_STATUSES.SUBSCRIBED,
    audiences: 3,
    added: dayAgo(18),
  },
  {
    id: 'con_04',
    email: 'alan@example.com',
    name: 'Alan Turing',
    status: DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED,
    audiences: 1,
    added: dayAgo(12),
  },
  {
    id: 'con_05',
    email: 'katherine@example.org',
    name: 'Katherine Johnson',
    status: DASHBOARD_CONTACT_STATUSES.SUBSCRIBED,
    audiences: 2,
    added: dayAgo(4),
  },
]

export const SITE_AUDIENCES_TOPICS: SiteAudiencesTopic[] = [
  {
    id: 'top_01',
    name: 'Product news',
    description: 'What we shipped, once a month.',
    start: DASHBOARD_TOPIC_CHOICES.OPT_IN,
    seen: DASHBOARD_TOPIC_VISIBILITIES.PUBLIC,
    on: true,
    daysAgo: 60,
  },
  {
    id: 'top_02',
    name: 'Changelog',
    description: 'Every release, as it ships.',
    start: DASHBOARD_TOPIC_CHOICES.OPT_OUT,
    seen: DASHBOARD_TOPIC_VISIBILITIES.PUBLIC,
    on: false,
    daysAgo: 44,
  },
  {
    id: 'top_03',
    name: 'Beta invitations',
    description: 'Early access to what is next.',
    start: DASHBOARD_TOPIC_CHOICES.OPT_OUT,
    seen: DASHBOARD_TOPIC_VISIBILITIES.PRIVATE,
    on: false,
    daysAgo: 9,
  },
]

export const SITE_AUDIENCES_PUBLIC_TOPICS: SiteAudiencesTopic[] = SITE_AUDIENCES_TOPICS.filter(
  (topic) => topic.seen === DASHBOARD_TOPIC_VISIBILITIES.PUBLIC,
)

export const SITE_AUDIENCES_TOPIC_ROWS = (): DashboardTopicItem[] =>
  SITE_AUDIENCES_TOPICS.map((topic) => ({
    id: topic.id,
    name: topic.name,
    description: topic.description,
    start: DASHBOARD_TOPIC_START_LABELS[topic.start]?.(),
    seen: DASHBOARD_TOPIC_SEEN_LABELS[topic.seen]?.(),
    added: dayAgo(topic.daysAgo),
  }))

export const SITE_AUDIENCES_PROPERTY: string = 'plan'

export const SITE_AUDIENCES_PROPERTY_SLOT: string = `{{${SITE_AUDIENCES_PROPERTY}}}`

export const SITE_AUDIENCES_PROPERTY_ROWS = (): DashboardPropertyItem[] => [
  {
    id: 'prop_plan',
    key: SITE_AUDIENCES_PROPERTY,
    type: DASHBOARD_PROPERTY_TYPE_LABELS[DASHBOARD_PROPERTY_TYPES.STRING]?.(),
    fallback: 'free',
    added: dayAgo(58),
  },
  {
    id: 'prop_seats',
    key: 'seats',
    type: DASHBOARD_PROPERTY_TYPE_LABELS[DASHBOARD_PROPERTY_TYPES.NUMBER]?.(),
    fallback: '1',
    added: dayAgo(58),
  },
  {
    id: 'prop_beta',
    key: 'beta',
    type: DASHBOARD_PROPERTY_TYPE_LABELS[DASHBOARD_PROPERTY_TYPES.BOOLEAN]?.(),
    fallback: 'false',
    added: dayAgo(21),
  },
  {
    id: 'prop_company',
    key: 'company',
    type: DASHBOARD_PROPERTY_TYPE_LABELS[DASHBOARD_PROPERTY_TYPES.STRING]?.(),
    fallback: 'your company',
    added: dayAgo(6),
  },
]

export const SITE_AUDIENCES_CONTACT_FACTS = (): PropertyListItem[] => [
  { id: 'name', label: m['site.audiences.contactName'](), value: 'Ada Lovelace' },
  { id: 'added', label: m['site.audiences.contactAdded'](), value: dayAgo(41) },
  {
    id: 'audiences',
    label: m['site.audiences.contactAudiences'](),
    value: 'Newsletter, Product updates',
  },
  {
    id: 'id',
    label: m['site.audiences.contactId'](),
    value: 'con_486cf92a1e02a43d335e2ff1',
    mono: true,
  },
]

export const SITE_AUDIENCES_CONTACT_VALUES: PropertyListItem[] = [
  { id: 'plan', label: SITE_AUDIENCES_PROPERTY, value: 'pro', mono: true },
  { id: 'seats', label: 'seats', value: '5', mono: true },
  { id: 'beta', label: 'beta', value: 'true', mono: true },
]

export const SITE_AUDIENCES_CARDS: HomepageFact[] = [
  {
    id: 'typed',
    icon: TextAa,
    title: () => m['site.audiences.typedLabel'](),
    line: () => m['site.audiences.typedLine'](),
  },
  {
    id: 'fallback',
    icon: BracketsCurly,
    title: () => m['site.audiences.fallbackLabel'](),
    line: () => m['site.audiences.fallbackLine']({ slot: SITE_AUDIENCES_PROPERTY_SLOT }),
  },
  {
    id: 'choice',
    icon: ArrowsSplit,
    title: () => m['site.audiences.choiceLabel'](),
    line: () => m['site.audiences.choiceLine'](),
  },
  {
    id: 'seen',
    icon: Eye,
    title: () => m['site.audiences.seenLabel'](),
    line: () => m['site.audiences.seenLine'](),
  },
]

export const SITE_AUDIENCES_WAYS: HomepageFact[] = [
  {
    id: 'api',
    icon: BracketsCurly,
    title: () => m['site.audiences.addApiTitle'](),
    line: () => m['site.audiences.addApiLine'](),
  },
  {
    id: 'console',
    icon: AppWindow,
    title: () => m['site.audiences.addConsoleTitle'](),
    line: () => m['site.audiences.addConsoleLine'](),
  },
  {
    id: 'flow',
    icon: FlowArrow,
    title: () => m['site.audiences.addFlowTitle'](),
    line: () => m['site.audiences.addFlowLine'](),
  },
  {
    id: 'join',
    icon: UserPlus,
    title: () => m['site.audiences.addJoinTitle'](),
    line: () => m['site.audiences.addJoinLine'](),
  },
]

export const SITE_AUDIENCES_LEAVE_STEPS: SiteAudiencesLeaveSteps = {
  ASK: 'ask',
  DONE: 'done',
  TOPICS: 'topics',
}

export const SITE_UNSUBSCRIBE_PARTS: SiteUnsubscribeParts = {
  CONFIRM: 'unsubscribe-confirm',
  DONE: 'unsubscribe-done',
  REASON: 'unsubscribe-reason',
  AGAIN: 'unsubscribe-again',
  TOPICS: 'unsubscribe-topics',
  ALL: 'unsubscribe-all',
}

export const SITE_AUDIENCES_LEAVE_ORDER: SiteAudiencesLeaveStep[] = [
  SITE_AUDIENCES_LEAVE_STEPS.ASK,
  SITE_AUDIENCES_LEAVE_STEPS.DONE,
  SITE_AUDIENCES_LEAVE_STEPS.TOPICS,
]

export const SITE_AUDIENCES_LEAVE_MS: number = 3800

export const SITE_AUDIENCES_LEAVE_TOKEN: string = 'ws_01.con_486cf92a.4b1f0c9e'

export const SITE_AUDIENCES_LEAVE_ADDRESS: string = `${PRODUCT_API_HOST}${fillPath(
  API_PATHS.DASHBOARD_UNSUBSCRIBE,
  { token: SITE_AUDIENCES_LEAVE_TOKEN },
)}`

export const SITE_AUDIENCES_LEAVE_BODY_CLASS: string =
  'bg-card flex min-h-[21rem] items-center justify-center px-6 py-8'

export const SITE_AUDIENCES_LEAVE_LAYER_CLASS: string = 'col-start-1 row-start-1 self-center'

export const SITE_AUDIENCES_LEAVE_HIDDEN_CLASS: string = 'invisible'

export const SITE_AUDIENCES_LEAVE_TITLE_CLASS: string =
  'text-foreground text-[19px] font-semibold leading-6 tracking-[-0.02em]'

export const SITE_AUDIENCES_LEAVE_TEXT_CLASS: string =
  'text-muted-foreground mt-2 text-sm leading-5'

export const SITE_AUDIENCES_LEAVE_WORKSPACE: string = 'Acme Mail'

export const SITE_AUDIENCES_LEAVE_NAME_CLASS: string = 'text-foreground mb-5 text-sm font-semibold'

export const SITE_AUDIENCES_LEAVE_FOOTER_CLASS: string = 'text-muted-foreground mt-6 text-xs'

export const SITE_AUDIENCES_LEAVE_REASON_CLASS: string =
  'flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm'

export const SITE_AUDIENCES_LEAVE_FACTS: HomepageFact[] = [
  {
    id: 'asks',
    icon: HandPalm,
    title: () => m['site.audiences.asksTitle'](),
    line: () => m['site.audiences.asksLine'](),
  },
  {
    id: 'click',
    icon: CursorClick,
    title: () => m['site.audiences.clickTitle'](),
    line: () => m['site.audiences.clickLine'](),
  },
  {
    id: 'topic',
    icon: CheckSquare,
    title: () => m['site.audiences.topicTitle'](),
    line: () => m['site.audiences.topicLine'](),
  },
  {
    id: 'words',
    icon: PencilSimpleLine,
    title: () => m['site.audiences.wordsTitle'](),
    line: () => m['site.audiences.wordsLine'](),
  },
]

export const SITE_AUDIENCES_QUESTIONS = (): FaqEntry[] => [
  {
    q: m['site.audiences.manyQ'](),
    a: m['site.audiences.manyA']({ count: DASHBOARD_CONTACT_AUDIENCES_MAX }),
  },
  { q: m['site.audiences.twiceQ'](), a: m['site.audiences.twiceA']() },
  { q: m['site.audiences.leaveQ'](), a: m['site.audiences.leaveA']() },
  { q: m['site.audiences.deleteQ'](), a: m['site.audiences.deleteA']() },
  {
    q: m['site.audiences.exportQ'](),
    a: m['site.audiences.exportA']({ rows: homepageCount(DASHBOARD_EXPORT_MAX_ROWS) }),
  },
  { q: m['site.audiences.flowQ'](), a: m['site.audiences.flowA']() },
]

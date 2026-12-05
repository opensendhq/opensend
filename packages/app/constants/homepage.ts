import { DESIGN_SYSTEM_API_LANGUAGES } from '@/constants/design-system-api'
import {
  DESIGN_SYSTEM_METRICS_EVENT_LIST,
  DESIGN_SYSTEM_METRICS_EVENTS,
} from '@/constants/design-system-metrics'
import { HomepageMarkPlatform } from '@/components/homepage/homepage-mark-platform'
import type {
  HomepageAgentStep,
  HomepageBroadcastLook,
  HomepageBroadcastStages,
  HomepageContact,
  HomepageDeliveryMark,
  HomepageDeliveryStates,
  HomepageDoorEntry,
  HomepageDoors,
  HomepageFact,
  HomepageProviderEntry,
  HomepageProviders,
  HomepageSectionIds,
  HomepageSectionMark,
  HomepageStatusNote,
  HomepageStep,
} from '@/types/interfaces/homepage'
import type { DesignSystemApiParams } from '@/types/types/design-system-api'
import type { DesignSystemMetricsEvent } from '@/types/types/design-system-metrics'
import type {
  HomepageBroadcastStage,
  HomepageDeliveryState,
  HomepageDoor,
  HomepageProvider,
  HomepageSectionId,
} from '@/types/types/homepage'
import {
  AppWindow,
  ArrowsClockwise,
  BracketsCurly,
  CalendarBlank,
  Code,
  CodeBlock,
  GitBranch,
  HandPalm,
  HardDrives,
  Key,
  Layout,
  PaperPlaneTilt,
  Paperclip,
  Question,
  Robot,
  Sparkle,
  SquaresFour,
  Stack,
  Tag,
  TerminalWindow,
  Wrench,
} from '@phosphor-icons/react'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_NAME, APP_SLUG } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import {
  PRODUCT_NAME,
  PRODUCT_REPOSITORY_NAME,
  PRODUCT_REPOSITORY_OWNER,
  PRODUCT_REPOSITORY_URL,
} from '@repo/api/constants/product-config'
import { TIME_RANGES } from '@repo/api/constants/ranges'
import type { TimeRange } from '@repo/api/types/types/ranges'
import type { RevealTag } from '@repo/ui/types/types/ui'
import { m } from '@repo/messages/paraglide/messages'
import type { CSSProperties } from 'react'
import { TIMELINE_TONES } from '@repo/ui/constants/shell'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { STATUS_KINDS, STATUS_STATES } from '@repo/ui/constants/status'
import { BACKEND_URL } from '@repo/ui/constants/urls'
import type { StatusState } from '@repo/ui/types/interfaces/status'
import type { StatusKind } from '@repo/ui/types/types/status'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { Transition } from 'motion/react'
import type { MetaDescriptor } from 'react-router'

export const HOMEPAGE_FOOTER_LINK_CLASS: string =
  'text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex items-center whitespace-nowrap rounded-sm text-[13px] leading-5 no-underline outline-none transition-hover focus-visible:ring-2'

export const HOMEPAGE_CODE_CHIP_CLASS: string =
  'bg-gray-a3 text-foreground rounded-md border px-1.5 py-0.5 font-mono text-xs'

export const HOMEPAGE_SIGN_IN_PATH: string = APP_PATHS.DASHBOARD_SIGN_IN

export const HOMEPAGE_SEND_OPERATION: string = 'send'

export const HOMEPAGE_SEND_SENDER: string = 'Acme'

export const HOMEPAGE_SEND_ADDRESS: string = 'hello@mail.example.com'

export const HOMEPAGE_SEND_RECIPIENT: string = 'ada@example.com'

export const HOMEPAGE_SEND_SUBJECT: string = 'Your receipt for November'

export const HOMEPAGE_SEND_TEXT: string = 'Thanks for your order.'

export const HOMEPAGE_SEND_PARAMS: DesignSystemApiParams = {
  from: `${HOMEPAGE_SEND_SENDER} <${HOMEPAGE_SEND_ADDRESS}>`,
  to: HOMEPAGE_SEND_RECIPIENT,
  subject: HOMEPAGE_SEND_SUBJECT,
  html: `<p>${HOMEPAGE_SEND_TEXT}</p>`,
}

export const HOMEPAGE_DOORS: HomepageDoors = {
  CODE: 'code',
  TERMINAL: 'terminal',
  AGENT: 'agent',
  REST: 'rest',
}

export const HOMEPAGE_DOOR_ORDER: HomepageDoor[] = [
  HOMEPAGE_DOORS.CODE,
  HOMEPAGE_DOORS.REST,
  HOMEPAGE_DOORS.TERMINAL,
  HOMEPAGE_DOORS.AGENT,
]

export const HOMEPAGE_DOOR_ENTRIES: Record<HomepageDoor, HomepageDoorEntry> = {
  [HOMEPAGE_DOORS.CODE]: {
    id: HOMEPAGE_DOORS.CODE,
    language: DESIGN_SYSTEM_API_LANGUAGES.NODE,
    email: 'em_02c41d09b7e4',
    caption: () => m['homepage.send.captionCode'](),
  },
  [HOMEPAGE_DOORS.TERMINAL]: {
    id: HOMEPAGE_DOORS.TERMINAL,
    language: DESIGN_SYSTEM_API_LANGUAGES.CLI,
    email: 'em_9a71c3e05f12',
    caption: () => m['homepage.send.captionTerminal'](),
  },
  [HOMEPAGE_DOORS.AGENT]: {
    id: HOMEPAGE_DOORS.AGENT,
    language: DESIGN_SYSTEM_API_LANGUAGES.AGENTS,
    email: 'em_4d0be8a2c6f9',
    caption: () => m['homepage.send.captionAgent'](),
  },
  [HOMEPAGE_DOORS.REST]: {
    id: HOMEPAGE_DOORS.REST,
    language: DESIGN_SYSTEM_API_LANGUAGES.CURL,
    email: 'em_c7f3120a9d58',
    caption: () => m['homepage.send.captionRest'](),
  },
}

export const HOMEPAGE_PROVIDERS: HomepageProviders = {
  PLATFORM: 'platform',
}

export const HOMEPAGE_PROVIDER_ORDER: HomepageProvider[] = [
  HOMEPAGE_PROVIDERS.PLATFORM,
]

export const HOMEPAGE_PROVIDER_ENTRIES: Record<HomepageProvider, HomepageProviderEntry> = {
  [HOMEPAGE_PROVIDERS.PLATFORM]: {
    id: HOMEPAGE_PROVIDERS.PLATFORM,
    icon: HomepageMarkPlatform,
    label: () => APP_NAME,
    to: fillPath(APP_PATHS.PROVIDER, { provider: APP_SLUG }),
  },
}

export const HOMEPAGE_DELIVERY_STATES: HomepageDeliveryStates = {
  WAITING: 'waiting',
  QUEUED: 'queued',
  DELIVERED: 'delivered',
  SCHEDULED: 'scheduled',
}

export const HOMEPAGE_DELIVERY_MARKS: Record<HomepageDeliveryState, HomepageDeliveryMark> = {
  [HOMEPAGE_DELIVERY_STATES.WAITING]: {
    tone: TIMELINE_TONES.NEUTRAL,
    label: () => m['homepage.send.waiting'](),
  },
  [HOMEPAGE_DELIVERY_STATES.QUEUED]: {
    tone: TIMELINE_TONES.INFO,
    label: () => m['homepage.console.statusQueued'](),
  },
  [HOMEPAGE_DELIVERY_STATES.DELIVERED]: {
    tone: TIMELINE_TONES.SUCCESS,
    label: () => m['homepage.console.statusDelivered'](),
  },
  [HOMEPAGE_DELIVERY_STATES.SCHEDULED]: {
    tone: TIMELINE_TONES.INFO,
    label: () => m['homepage.send.scheduled'](),
  },
}

export const HOMEPAGE_HERO_ACCEPT_MS: number = 450

export const HOMEPAGE_HERO_CHARS_PER_SECOND: number = 130

export const HOMEPAGE_HERO_DELIVER_MS: number = 850

export const HOMEPAGE_HERO_EMAIL_SPRING: Transition = {
  type: 'spring',
  stiffness: 260,
  damping: 22,
}

export const HOMEPAGE_STARS_QUERY_KEY: string[] = ['homepage-repository']

export const HOMEPAGE_STAR_SYMBOL: string = '\u2605'

export const HOMEPAGE_REPOSITORY_MISSING_STATUS: number = 404

export const HOMEPAGE_STATUS_QUERY_KEY: string[] = ['homepage-health']

export const HOMEPAGE_STATUS_REFRESH_MS: number = 60_000

export const HOMEPAGE_STATUS_TIMEOUT_MS: number = 5000

export const HOMEPAGE_HEALTH_URL: string = `${BACKEND_URL}${API_PATHS.DASHBOARD_HEALTH}`

export const HOMEPAGE_STATUS_UP: StatusState = {
  ...STATUS_STATES[STATUS_KINDS.OPERATIONAL],
  label: () => m['homepage.footer.statusUp'](),
}

export const HOMEPAGE_STATUS_DOWN: StatusState = {
  ...STATUS_STATES[STATUS_KINDS.OUTAGE],
  label: () => m['homepage.footer.statusDown'](),
  pulse: false,
}

export const HOMEPAGE_STATUS_CHECKING: StatusState = {
  ...STATUS_STATES[STATUS_KINDS.UNKNOWN],
  label: () => m['homepage.footer.statusChecking'](),
  pulse: false,
}

export const HOMEPAGE_STATUS_NOTES: Partial<Record<StatusKind, HomepageStatusNote>> = {
  [STATUS_KINDS.OPERATIONAL]: {
    word: () => m['homepage.footer.statusUpWord'](),
    line: () => m['homepage.footer.statusUpLine'](),
  },
  [STATUS_KINDS.OUTAGE]: {
    word: () => m['homepage.footer.statusDownWord'](),
    line: () => m['homepage.footer.statusDownLine'](),
  },
  [STATUS_KINDS.UNKNOWN]: {
    word: () => m['homepage.footer.statusCheckingWord'](),
    line: () => m['homepage.footer.statusCheckingLine'](),
  },
}

export const HOMEPAGE_STARS_STALE_MS: number = 3_600_000

export const HOMEPAGE_STARS_KEEP_MS: number = 600_000

export const HOMEPAGE_STARS_STORAGE_KEY: string = [
  'homepage-stars',
  PRODUCT_REPOSITORY_OWNER,
  PRODUCT_REPOSITORY_NAME,
].join(':')

export const HOMEPAGE_STARS_FORMAT: Intl.NumberFormatOptions = {
  notation: 'compact',
  maximumFractionDigits: 1,
}

export const HOMEPAGE_GITHUB_HEADERS: Record<string, string> = {
  Accept: 'application/vnd.github+json',
}

export const HOMEPAGE_LIVE_STATUS: StatusState = {
  ...STATUS_STATES[STATUS_KINDS.OPERATIONAL],
  pulse: true,
}

export const HOMEPAGE_RESPONSE_STATUS: number = 200

export const HOMEPAGE_TERMINAL_CHARS_PER_SECOND: number = 36

export const HOMEPAGE_TERMINAL_CARET: string = '\u258d'

export const HOMEPAGE_AGENT_STEP_MS: number = 900

export const HOMEPAGE_CONSOLE_CYCLE_MS: number = 5200

export const HOMEPAGE_CLONE_SAMPLE: string = [
  `git clone ${PRODUCT_REPOSITORY_URL}`,
  `cd ${PRODUCT_REPOSITORY_NAME}`,
  'bun install',
  'bun run dev',
].join('\n')

export const HOMEPAGE_AGENT_DOMAIN: string = 'mail.example.com'

export const HOMEPAGE_AGENT_STEPS: HomepageAgentStep[] = [
  { id: 'broadcast', tool: 'broadcasts_list', detail: () => HOMEPAGE_BROADCAST_NAME },
  { id: 'audience', tool: 'audiences_get', detail: () => m['homepage.agents.runAudienceValue']() },
  { id: 'domain', tool: 'domains_get', detail: () => HOMEPAGE_AGENT_DOMAIN },
]

export const HOMEPAGE_AGENT_LAST_STEP: number = HOMEPAGE_AGENT_STEPS.length + 1

export const HOMEPAGE_CHART_RANGE: TimeRange = TIME_RANGES.CUSTOM

export const HOMEPAGE_CONSOLE_EVENTS: DesignSystemMetricsEvent[] =
  DESIGN_SYSTEM_METRICS_EVENT_LIST.map((entry) => entry.id)

export const HOMEPAGE_EVENT_LABELS: Record<DesignSystemMetricsEvent, () => string> = {
  [DESIGN_SYSTEM_METRICS_EVENTS.DELIVERED]: () => m['homepage.console.statusDelivered'](),
  [DESIGN_SYSTEM_METRICS_EVENTS.OPENED]: () => m['homepage.console.statusOpened'](),
  [DESIGN_SYSTEM_METRICS_EVENTS.CLICKED]: () => m['homepage.console.statusClicked'](),
  [DESIGN_SYSTEM_METRICS_EVENTS.BOUNCED]: () => m['homepage.console.statusBounced'](),
  [DESIGN_SYSTEM_METRICS_EVENTS.COMPLAINED]: () => m['homepage.console.statusComplained'](),
}

export const HOMEPAGE_SECTION_IDS: HomepageSectionIds = {
  SEND: 'send',
  CONSOLE: 'console',
  AI: 'ai',
  AGENTS: 'agents',
  DEVELOPERS: 'developers',
  FEATURES: 'features',
  TEMPLATES: 'templates',
  SELF_HOST: 'self-host',
  PRICING: 'pricing',
  OPEN_SOURCE: 'open-source',
  QUESTIONS: 'questions',
}

export const HOMEPAGE_SECTION_MARKS: Record<HomepageSectionId, HomepageSectionMark> = {
  [HOMEPAGE_SECTION_IDS.SEND]: {
    tone: FEATURE_TONES.BLUE,
    icon: PaperPlaneTilt,
    name: () => m['homepage.send.name'](),
  },
  [HOMEPAGE_SECTION_IDS.CONSOLE]: {
    tone: FEATURE_TONES.NEUTRAL,
    icon: AppWindow,
    name: () => m['homepage.showcase.name'](),
  },
  [HOMEPAGE_SECTION_IDS.AI]: {
    tone: FEATURE_TONES.VIOLET,
    icon: Sparkle,
    name: () => m['homepage.ai.name'](),
  },
  [HOMEPAGE_SECTION_IDS.AGENTS]: {
    tone: FEATURE_TONES.VIOLET,
    icon: Robot,
    name: () => m['homepage.agents.name'](),
  },
  [HOMEPAGE_SECTION_IDS.DEVELOPERS]: {
    tone: FEATURE_TONES.NEUTRAL,
    icon: CodeBlock,
    name: () => m['homepage.developers.name'](),
  },
  [HOMEPAGE_SECTION_IDS.FEATURES]: {
    tone: FEATURE_TONES.NEUTRAL,
    icon: SquaresFour,
    name: () => m['homepage.features.name'](),
  },
  [HOMEPAGE_SECTION_IDS.TEMPLATES]: {
    tone: FEATURE_TONES.AMBER,
    icon: Layout,
    name: () => m['homepage.templates.name'](),
  },
  [HOMEPAGE_SECTION_IDS.SELF_HOST]: {
    tone: FEATURE_TONES.NEUTRAL,
    icon: HardDrives,
    name: () => m['homepage.selfHost.name'](),
  },
  [HOMEPAGE_SECTION_IDS.PRICING]: {
    tone: FEATURE_TONES.NEUTRAL,
    icon: Tag,
    name: () => m['homepage.pricing.name'](),
  },
  [HOMEPAGE_SECTION_IDS.OPEN_SOURCE]: {
    tone: FEATURE_TONES.NEUTRAL,
    icon: GitBranch,
    name: () => m['homepage.openSource.name'](),
  },
  [HOMEPAGE_SECTION_IDS.QUESTIONS]: {
    tone: FEATURE_TONES.NEUTRAL,
    icon: Question,
    name: () => m['homepage.questions.name'](),
  },
}

export const HOMEPAGE_DOOR_STEPS: HomepageStep[] = [
  {
    id: HOMEPAGE_DOORS.CODE,
    icon: Code,
    title: () => m['homepage.send.doorCode'](),
    line: () => m['homepage.send.doorCodeLine'](),
  },
  {
    id: HOMEPAGE_DOORS.REST,
    icon: BracketsCurly,
    title: () => m['homepage.send.doorRest'](),
    line: () => m['homepage.send.doorRestLine'](),
  },
  {
    id: HOMEPAGE_DOORS.TERMINAL,
    icon: TerminalWindow,
    title: () => m['homepage.send.doorTerminal'](),
    line: () => m['homepage.send.doorTerminalLine'](),
  },
  {
    id: HOMEPAGE_DOORS.AGENT,
    icon: Robot,
    title: () => m['homepage.send.doorAgent'](),
    line: () => m['homepage.send.doorAgentLine'](),
  },
]

export const HOMEPAGE_META = (): MetaDescriptor[] => [
  { title: m['homepage.meta.title']({ product: PRODUCT_NAME }) },
  {
    name: 'description',
    content: m['homepage.meta.description']({ product: PRODUCT_NAME }),
  },
]

export const HOMEPAGE_RAILS_CLASS: string = 'mx-auto w-full max-w-[1200px] border-x'

export const HOMEPAGE_SECTION_CLASS: string = 'scroll-mt-14 border-b outline-none'

export const HOMEPAGE_SECTION_FADE: number = 0.7

export const HOMEPAGE_INSET_CLASS: string = 'px-6 sm:px-10 lg:px-16'

export const HOMEPAGE_STICKY_TOP_CLASS: string = 'top-20'

export const HOMEPAGE_DISPLAY_CLASS: string =
  'text-foreground text-[clamp(2.5rem,5.6vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.045em]'

export const HOMEPAGE_HEADING_CLASS: string =
  'text-[clamp(1.75rem,3.3vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.035em]'

export const HOMEPAGE_FIGURE_TITLE_CLASS: string =
  'text-muted-foreground text-[15px] font-medium leading-6 tracking-[-0.01em]'

export const HOMEPAGE_BAND_TAG_CLASS: string =
  'absolute left-6 top-0 z-10 -translate-y-1/2 sm:left-10 lg:left-16'

export const HOMEPAGE_BAND_CELLS_CLASS: string =
  'rounded-surface grid grid-cols-2 gap-px overflow-hidden border border-[color-mix(in_oklab,var(--tone-band-ink)_24%,var(--tone-band))] bg-[color-mix(in_oklab,var(--tone-band-ink)_24%,var(--tone-band))]'

export const HOMEPAGE_BAND_CELL_CLASS: string =
  'bg-[color-mix(in_oklab,var(--tone-band-ink)_7%,var(--tone-band))] px-5 py-6'

export const HOMEPAGE_BAND_TILE_CLASS: string =
  'bg-tone-band-ink text-tone-band flex size-9 items-center justify-center rounded-lg [&_svg]:size-[18px]'

export const HOMEPAGE_LEDE_CLASS: string =
  'text-muted-foreground text-[17px] leading-[1.55] sm:text-[19px]'

export const HOMEPAGE_STICKER_ROW_CLASS: string =
  'pointer-events-none absolute -top-[3.4rem] right-10 z-10 flex items-start gap-3 max-md:-top-[3.6rem] max-md:right-3 max-md:origin-bottom-right max-md:scale-[0.74] lg:right-20'

export const HOMEPAGE_STICKER_DROP: number = 18

export const HOMEPAGE_CONSOLE_RISE: number = 28

export const HOMEPAGE_CONSOLE_SWAP: number = 10

export const HOMEPAGE_STICKER_LATE_FLOAT: CSSProperties = { '--float-delay': '-1.4s' } as CSSProperties

export const HOMEPAGE_HEADING_TAG: RevealTag = 'h2'

export const HOMEPAGE_PAGE_HEADING_TAG: RevealTag = 'h1'

export const HOMEPAGE_SEND_FACTS: HomepageFact[] = [
  {
    id: 'batch',
    icon: Stack,
    title: () => m['homepage.send.batchTitle'](),
    line: () => m['homepage.send.batchLine'](),
  },
  {
    id: 'schedule',
    icon: CalendarBlank,
    title: () => m['homepage.send.scheduleTitle'](),
    line: () => m['homepage.send.scheduleLine'](),
  },
  {
    id: 'attach',
    icon: Paperclip,
    title: () => m['homepage.send.attachTitle'](),
    line: () => m['homepage.send.attachLine'](),
  },
  {
    id: 'repeat',
    icon: ArrowsClockwise,
    title: () => m['homepage.send.repeatTitle'](),
    line: () => m['homepage.send.repeatLine'](),
  },
]

export const HOMEPAGE_AGENT_FACTS: HomepageFact[] = [
  {
    id: 'tools',
    icon: Wrench,
    title: () => m['homepage.agents.toolsTitle'](),
    line: () => m['homepage.agents.toolsLine'](),
  },
  {
    id: 'scopes',
    icon: Key,
    title: () => m['homepage.agents.scopesTitle'](),
    line: () => m['homepage.agents.scopesLine'](),
  },
  {
    id: 'confirm',
    icon: HandPalm,
    title: () => m['homepage.agents.confirmTitle'](),
    line: () => m['homepage.agents.confirmLine'](),
  },
  {
    id: 'assistant',
    icon: Sparkle,
    title: () => m['homepage.agents.assistantTitle'](),
    line: () => m['homepage.agents.assistantLine'](),
  },
]

export const HOMEPAGE_SEND_CYCLE_MS: number = 7200

export const HOMEPAGE_HERO_ROW_MS: number = 2400

export const HOMEPAGE_HERO_ROWS: number = 5

export const HOMEPAGE_HERO_SETTLE_MS: number = 900

export const HOMEPAGE_TEMPLATE_BASE: string = [
  '<h1>Your order is on its way</h1>',
  '<p>Hi {{NAME}},</p>',
  '<p>Order {{ORDER}} left our warehouse today.</p>',
  '',
].join('\n')

export const HOMEPAGE_TEMPLATE_TAIL: string = '<p>Total: {{TOTAL}}</p>'

export const HOMEPAGE_TEMPLATE_CHARS_PER_SECOND: number = 16

export const HOMEPAGE_TEMPLATE_PREVIEW_STEP: number = 6

export const HOMEPAGE_TEMPLATE_SUBJECT: string = 'Your order is on its way'

export const HOMEPAGE_BROADCAST_STAGES: HomepageBroadcastStages = {
  SCHEDULED: 'scheduled',
  SENDING: 'sending',
  SENT: 'sent',
}

export const HOMEPAGE_BROADCAST_LOOKS: Record<HomepageBroadcastStage, HomepageBroadcastLook> = {
  [HOMEPAGE_BROADCAST_STAGES.SCHEDULED]: {
    tone: TIMELINE_TONES.NEUTRAL,
    label: () => m['homepage.broadcasts.statusScheduled'](),
  },
  [HOMEPAGE_BROADCAST_STAGES.SENDING]: {
    tone: TIMELINE_TONES.INFO,
    label: () => m['homepage.broadcasts.statusSending'](),
  },
  [HOMEPAGE_BROADCAST_STAGES.SENT]: {
    tone: TIMELINE_TONES.SUCCESS,
    label: () => m['homepage.broadcasts.statusSent'](),
  },
}

export const HOMEPAGE_BROADCAST_NAME: string = 'Launch week'

export const HOMEPAGE_BROADCAST_RECIPIENTS: number = 1034

export const HOMEPAGE_BROADCAST_BATCH: number = 100

export const HOMEPAGE_BROADCAST_STEP_MS: number = 340

export const HOMEPAGE_BROADCAST_WAIT_STEPS: number = 4

export const HOMEPAGE_BROADCAST_REST_STEPS: number = 14

export const HOMEPAGE_BROADCAST_COPIES: number = 3

export const HOMEPAGE_CONTACTS: HomepageContact[] = [
  { id: 'ada', name: 'Ada', email: 'ada@example.com' },
  { id: 'grace', name: 'Grace', email: 'grace@example.com' },
  { id: 'linus', name: 'Linus', email: 'linus@example.org' },
  { id: 'margaret', name: 'Margaret', email: 'margaret@example.net' },
  { id: 'alan', name: 'Alan', email: 'alan@example.com' },
  { id: 'katherine', name: 'Katherine', email: 'katherine@example.org' },
  { id: 'dennis', name: 'Dennis', email: 'dennis@example.com' },
]

export const HOMEPAGE_QUESTIONS = (): FaqEntry[] => [
  { q: m['homepage.questions.hostQ'](), a: m['homepage.questions.hostA']() },
  {
    q: m['homepage.questions.providerQ'](),
    a: m['homepage.questions.providerA']({ platform: APP_NAME }),
  },
  {
    q: m['homepage.questions.migrateQ'](),
    a: m['homepage.questions.migrateA']({ product: PRODUCT_NAME }),
  },
  { q: m['homepage.questions.agentQ'](), a: m['homepage.questions.agentA']() },
  { q: m['homepage.questions.sdkQ'](), a: m['homepage.questions.sdkA']() },
  {
    q: m['homepage.questions.partQ']({ product: PRODUCT_NAME }),
    a: m['homepage.questions.partA']({ product: PRODUCT_NAME }),
  },
]

export const HOMEPAGE_CENTS_PER_UNIT: number = 100

export const HOMEPAGE_PRICE_FORMAT: Intl.NumberFormatOptions = {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
}

export const HOMEPAGE_COUNT_FORMAT: Intl.NumberFormatOptions = { maximumFractionDigits: 0 }

export const HOMEPAGE_PERCENT: number = 100

export const HOMEPAGE_SHARE_FORMAT: Intl.NumberFormatOptions = {
  style: 'percent',
  maximumFractionDigits: 0,
}

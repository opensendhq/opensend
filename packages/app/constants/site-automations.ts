import {
  DASHBOARD_EDITOR_RUN_COLUMNS,
  DASHBOARD_EDITOR_RUN_END,
} from '@/constants/dashboard-automation-editor'
import { editorRunAt } from '@/constants/dashboard-automation-editor-copy'
import {
  DASHBOARD_AUTOMATION_STARTER_IDS,
  DASHBOARD_AUTOMATION_STARTERS,
  dashboardAutomationStarter,
} from '@/constants/dashboard-automation-starters'
import {
  DASHBOARD_RUN_REASON_LABELS,
  DASHBOARD_STEP_KIND_LABELS,
} from '@/constants/dashboard-automation-text'
import type { DashboardEditorRunRow } from '@/types/interfaces/dashboard-automation-editor'
import type { HomepageFact } from '@/types/interfaces/homepage'
import type { SiteStep } from '@/types/interfaces/site'
import type { SiteAutomationsStartSteps } from '@/types/interfaces/site-automations'
import type { DashboardAutomationStarterId } from '@/types/types/dashboard-automations'
import {
  ArrowsClockwise,
  Broadcast,
  CalendarBlank,
  CalendarCheck,
  CheckCircle,
  ClockCountdown,
  CreditCard,
  EnvelopeSimple,
  Flask,
  FlowArrow,
  HandPalm,
  Hourglass,
  Lightning,
  PauseCircle,
  Receipt,
  SignOut,
  Stack,
  Timer,
  UserPlus,
  WarningCircle,
} from '@phosphor-icons/react'
import {
  DASHBOARD_AUTOMATION_DAYS_MAX,
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_AUTOMATION_STEPS_MAX,
  DASHBOARD_RUN_REASONS,
  DASHBOARD_RUN_STATUSES,
  DASHBOARD_RUNS_PER_TICK,
  DASHBOARD_SYSTEM_EVENTS,
  DASHBOARD_TEST_SUBJECT,
} from '@repo/api/constants/dashboard-automations'
import { valuesOf } from '@repo/api/constants/sets'
import { m } from '@repo/messages/paraglide/messages'
import type { ToneIconProps } from '@repo/ui/types/interfaces/tones'
import type { FaqEntry } from '@repo/ui/types/interfaces/ui'
import type { DataColumn } from '@repo/ui/types/types/ui'
import type { ComponentType } from 'react'

export const SITE_AUTOMATIONS_RESOURCES: string[] = ['automations', 'runs', 'events']

export const SITE_AUTOMATIONS_KIND_COUNT: number = valuesOf(DASHBOARD_AUTOMATION_STEP_KINDS).length

export const SITE_AUTOMATIONS_EVENT_COUNT: number = valuesOf(DASHBOARD_SYSTEM_EVENTS).length

export const SITE_AUTOMATIONS_STARTER_COUNT = (): number =>
  DASHBOARD_AUTOMATION_STARTERS().filter(
    (starter) => starter.id !== DASHBOARD_AUTOMATION_STARTER_IDS.BLANK,
  ).length

export const SITE_AUTOMATIONS_TEST_MARK: string = DASHBOARD_TEST_SUBJECT.trim()

export const SITE_AUTOMATIONS_LIMITS: HomepageFact[] = [
  {
    id: 'kinds',
    icon: Stack,
    title: () => m['site.automations.kindsTitle']({ count: SITE_AUTOMATIONS_KIND_COUNT }),
    line: () => m['site.automations.kindsLine'](),
  },
  {
    id: 'steps',
    icon: FlowArrow,
    title: () => m['site.automations.stepsTitle']({ count: DASHBOARD_AUTOMATION_STEPS_MAX }),
    line: () => m['site.automations.stepsLine'](),
  },
  {
    id: 'wait',
    icon: Hourglass,
    title: () => m['site.automations.waitTitle']({ count: DASHBOARD_AUTOMATION_DAYS_MAX }),
    line: () => m['site.automations.waitLine'](),
  },
  {
    id: 'tick',
    icon: Timer,
    title: () => m['site.automations.tickTitle'](),
    line: () => m['site.automations.tickLine']({ count: DASHBOARD_RUNS_PER_TICK }),
  },
]

export const SITE_AUTOMATIONS_START_IDS: SiteAutomationsStartSteps = {
  EVENT: 'event',
  PAYMENT: 'payment',
  ENROL: 'enrol',
}

export const SITE_AUTOMATIONS_START_STEPS: SiteStep[] = [
  {
    id: SITE_AUTOMATIONS_START_IDS.EVENT,
    icon: Broadcast,
    title: () => m['site.automations.startEventTitle'](),
    line: () => m['site.automations.startEventLine'](),
  },
  {
    id: SITE_AUTOMATIONS_START_IDS.PAYMENT,
    icon: CreditCard,
    title: () => m['site.automations.startPaymentTitle'](),
    line: () => m['site.automations.startPaymentLine'](),
  },
  {
    id: SITE_AUTOMATIONS_START_IDS.ENROL,
    icon: UserPlus,
    title: () => m['site.automations.startEnrolTitle'](),
    line: () => m['site.automations.startEnrolLine'](),
  },
]

export const SITE_AUTOMATIONS_TRIGGERS: HomepageFact[] = [
  {
    id: 'event',
    icon: Lightning,
    title: () => m['site.automations.triggerEventLabel'](),
    line: () => m['site.automations.triggerEventLine']({ count: SITE_AUTOMATIONS_EVENT_COUNT }),
  },
  {
    id: 'schedule',
    icon: ArrowsClockwise,
    title: () => m['site.automations.triggerScheduleLabel'](),
    line: () => m['site.automations.triggerScheduleLine'](),
  },
  {
    id: 'date',
    icon: CalendarBlank,
    title: () => m['site.automations.triggerDateLabel'](),
    line: () => m['site.automations.triggerDateLine'](),
  },
  {
    id: 'manual',
    icon: HandPalm,
    title: () => m['site.automations.triggerManualLabel'](),
    line: () => m['site.automations.triggerManualLine'](),
  },
]

export const SITE_AUTOMATIONS_STARTER_ORDER: DashboardAutomationStarterId[] = [
  DASHBOARD_AUTOMATION_STARTER_IDS.WELCOME,
  DASHBOARD_AUTOMATION_STARTER_IDS.WIN_BACK,
  DASHBOARD_AUTOMATION_STARTER_IDS.FAILED_PAYMENT,
  DASHBOARD_AUTOMATION_STARTER_IDS.WEEKLY_DIGEST,
  DASHBOARD_AUTOMATION_STARTER_IDS.DATE_REMINDER,
]

export const SITE_AUTOMATIONS_STARTER_ICONS: Partial<
  Record<DashboardAutomationStarterId, ComponentType<ToneIconProps>>
> = {
  [DASHBOARD_AUTOMATION_STARTER_IDS.WELCOME]: EnvelopeSimple,
  [DASHBOARD_AUTOMATION_STARTER_IDS.WIN_BACK]: ArrowsClockwise,
  [DASHBOARD_AUTOMATION_STARTER_IDS.FAILED_PAYMENT]: Receipt,
  [DASHBOARD_AUTOMATION_STARTER_IDS.WEEKLY_DIGEST]: CalendarCheck,
  [DASHBOARD_AUTOMATION_STARTER_IDS.DATE_REMINDER]: ClockCountdown,
}

export const SITE_AUTOMATIONS_STARTER_STEPS: SiteStep[] = SITE_AUTOMATIONS_STARTER_ORDER.map(
  (id) => {
    const starter = dashboardAutomationStarter(id)
    return {
      id,
      icon: SITE_AUTOMATIONS_STARTER_ICONS[id] ?? FlowArrow,
      title: () => starter.label,
      line: () => starter.description,
    }
  },
)

export const SITE_AUTOMATIONS_STARTER_CYCLE_MS: number = 7200

export const SITE_AUTOMATIONS_CANVAS_CLASS: string =
  'bg-card rounded-surface shadow-raised relative h-[30rem] min-w-0 overflow-hidden border lg:h-[38rem]'

export const SITE_AUTOMATIONS_RUN_METHOD: string = 'runs.get'

export const SITE_AUTOMATIONS_RUN_FACT_IDS: string[] = ['source', 'version']

export const SITE_AUTOMATIONS_RUN_STEP_MS: number = 1300

export const SITE_AUTOMATIONS_RUN_REST_STEPS: number = 4

export const SITE_AUTOMATIONS_RUN_BODY_CLASS: string =
  'grid min-h-[29rem] content-start gap-6 p-5'

export const SITE_AUTOMATIONS_TABLE_CLASS: string = 'rounded-none border-0'

export const SITE_AUTOMATIONS_RUN_COLUMN_IDS: string[] = ['person', 'status', 'where']

export const SITE_AUTOMATIONS_RUN_COLUMNS = (): DataColumn<DashboardEditorRunRow>[] =>
  DASHBOARD_EDITOR_RUN_COLUMNS().filter((column) =>
    SITE_AUTOMATIONS_RUN_COLUMN_IDS.includes(column.id),
  )

export const SITE_AUTOMATIONS_RUN_SOURCE: string = 'user.signed_up'

export const SITE_AUTOMATIONS_RUN_ROWS = (): DashboardEditorRunRow[] => [
  {
    id: 'run_06',
    email: 'katherine@example.org',
    status: DASHBOARD_RUN_STATUSES.RUNNING,
    where: editorRunAt('Welcome'),
    source: SITE_AUTOMATIONS_RUN_SOURCE,
    started: '',
    wakes: '',
    test: false,
  },
  {
    id: 'run_05',
    email: 'alan@example.com',
    status: DASHBOARD_RUN_STATUSES.WAITING,
    where: editorRunAt(DASHBOARD_STEP_KIND_LABELS[DASHBOARD_AUTOMATION_STEP_KINDS.DELAY]?.()),
    source: SITE_AUTOMATIONS_RUN_SOURCE,
    started: '',
    wakes: '',
    test: false,
  },
  {
    id: 'run_04',
    email: 'grace@example.com',
    status: DASHBOARD_RUN_STATUSES.COMPLETED,
    where: DASHBOARD_EDITOR_RUN_END(),
    source: SITE_AUTOMATIONS_RUN_SOURCE,
    started: '',
    wakes: '',
    test: false,
  },
  {
    id: 'run_03',
    email: 'linus@example.org',
    status: DASHBOARD_RUN_STATUSES.EXITED,
    where: DASHBOARD_RUN_REASON_LABELS[DASHBOARD_RUN_REASONS.UNSUBSCRIBED]?.(),
    source: SITE_AUTOMATIONS_RUN_SOURCE,
    started: '',
    wakes: '',
    test: false,
  },
  {
    id: 'run_02',
    email: 'margaret@example.net',
    status: DASHBOARD_RUN_STATUSES.FAILED,
    where: DASHBOARD_RUN_REASON_LABELS[DASHBOARD_RUN_REASONS.MISSING_VARIABLE]?.(),
    source: SITE_AUTOMATIONS_RUN_SOURCE,
    started: '',
    wakes: '',
    test: false,
  },
  {
    id: 'run_01',
    email: 'you@example.com',
    status: DASHBOARD_RUN_STATUSES.COMPLETED,
    where: DASHBOARD_EDITOR_RUN_END(),
    source: SITE_AUTOMATIONS_RUN_SOURCE,
    started: '',
    wakes: '',
    test: true,
  },
]

export const SITE_AUTOMATIONS_STATUSES: HomepageFact[] = [
  {
    id: DASHBOARD_RUN_STATUSES.WAITING,
    icon: Hourglass,
    title: () => m['site.automations.waitingTitle'](),
    line: () => m['site.automations.waitingLine'](),
  },
  {
    id: DASHBOARD_RUN_STATUSES.COMPLETED,
    icon: CheckCircle,
    title: () => m['site.automations.completedTitle'](),
    line: () => m['site.automations.completedLine'](),
  },
  {
    id: DASHBOARD_RUN_STATUSES.EXITED,
    icon: SignOut,
    title: () => m['site.automations.exitedTitle'](),
    line: () => m['site.automations.exitedLine'](),
  },
  {
    id: DASHBOARD_RUN_STATUSES.FAILED,
    icon: WarningCircle,
    title: () => m['site.automations.failedTitle'](),
    line: () => m['site.automations.failedLine'](),
  },
]

export const SITE_AUTOMATIONS_RULES: HomepageFact[] = [
  {
    id: 'once',
    icon: CheckCircle,
    title: () => m['site.automations.onceTitle'](),
    line: () => m['site.automations.onceLine'](),
  },
  {
    id: 'hold',
    icon: PauseCircle,
    title: () => m['site.automations.holdTitle'](),
    line: () => m['site.automations.holdLine'](),
  },
  {
    id: 'test',
    icon: Flask,
    title: () => m['site.automations.testTitle'](),
    line: () => m['site.automations.testLine']({ mark: SITE_AUTOMATIONS_TEST_MARK }),
  },
  {
    id: 'respect',
    icon: HandPalm,
    title: () => m['site.automations.respectTitle'](),
    line: () => m['site.automations.respectLine'](),
  },
]

export const SITE_AUTOMATIONS_QUESTIONS = (): FaqEntry[] => [
  { q: m['site.automations.startQ'](), a: m['site.automations.startA']() },
  { q: m['site.automations.editQ'](), a: m['site.automations.editA']() },
  { q: m['site.automations.twiceQ'](), a: m['site.automations.twiceA']() },
  { q: m['site.automations.failQ'](), a: m['site.automations.failA']() },
  {
    q: m['site.automations.waitQ'](),
    a: m['site.automations.waitA']({ count: DASHBOARD_AUTOMATION_DAYS_MAX }),
  },
  { q: m['site.automations.missingQ'](), a: m['site.automations.missingA']() },
]

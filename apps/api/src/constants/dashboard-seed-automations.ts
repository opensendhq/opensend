import {
  DASHBOARD_AUTOMATION_NO_COUNTS,
  DASHBOARD_AUTOMATION_PAUSE_REASONS,
  DASHBOARD_AUTOMATION_SETTINGS,
  DASHBOARD_AUTOMATION_STATUSES,
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_AUTOMATION_TRIGGER_KINDS,
  DASHBOARD_CONDITION_EMAIL_STATUSES,
  DASHBOARD_CONDITION_KINDS,
  DASHBOARD_DURATION_UNITS,
  DASHBOARD_EVENT_FIELD_TYPES,
  DASHBOARD_PAUSE_MODES,
  DASHBOARD_RUN_REASONS,
  DASHBOARD_RUN_STATUSES,
  DASHBOARD_SCHEDULE_INTERVALS,
  DASHBOARD_STEP_NO_COUNTS,
  DASHBOARD_STEP_OUTCOMES,
  DASHBOARD_SYSTEM_EVENTS,
  DASHBOARD_WEEKDAYS,
  dashboardEntryId,
  dashboardEventId,
  dashboardFlowId,
  dashboardPersonKey,
} from '#api/constants/dashboard-automations'
import { DASHBOARD_DEMO_WORKSPACE_ID } from '#api/constants/dashboard'
import { DASHBOARD_CONTACT_STATUSES } from '#api/constants/dashboard-sets'
import type {
  DashboardAutomationEntryRow,
  DashboardAutomationFlowRow,
  DashboardAutomationRow,
  DashboardAutomationRunRow,
  DashboardAutomationSettings,
  DashboardAutomationStateRow,
  DashboardAutomationStep,
  DashboardAutomationTrigger,
  DashboardEventLogRow,
  DashboardEventRow,
  DashboardStepCounts,
} from '#api/types/interfaces/dashboard-automations'
import type { DashboardSeedEntry } from '#api/types/types/dashboard'

const SEED_DAY: number = 1440

const SEED_HOUR: number = 60

const SEED_SENDER: string = 'Acme <hello@mail.example.com>'

const SEED_TRANSACTIONAL: DashboardAutomationSettings = {
  ...DASHBOARD_AUTOMATION_SETTINGS,
  respectUnsubscribes: false,
}

const SEED_WELCOME_TRIGGER: DashboardAutomationTrigger = {
  kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT,
  event: 'user.signed_up',
}

const SEED_WELCOME_STEPS: DashboardAutomationStep[] = [
  {
    id: 'welcome',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    name: 'Welcome to Acme',
    next: 'wait_open',
    from: SEED_SENDER,
    subject: 'Welcome to Acme, {{first_name}}',
    html: '<h1>Welcome, {{first_name}}</h1><p>Here is how to get started.</p>',
  },
  {
    id: 'wait_open',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.DELAY,
    next: 'opened',
    amount: 2,
    unit: DASHBOARD_DURATION_UNITS.DAYS,
  },
  {
    id: 'opened',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION,
    name: 'Opened the welcome?',
    yes: 'guide',
    no: 'nudge',
    conditions: [
      {
        kind: DASHBOARD_CONDITION_KINDS.EMAIL,
        step: 'welcome',
        status: DASHBOARD_CONDITION_EMAIL_STATUSES.OPENED,
      },
    ],
  },
  {
    id: 'guide',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    name: 'Getting started guide',
    next: 'wait_guide',
    from: SEED_SENDER,
    subject: 'Three things to try first',
    html: '<p>Send your first email, add a domain, invite your team.</p>',
  },
  {
    id: 'wait_guide',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.DELAY,
    next: 'invite',
    amount: 3,
    unit: DASHBOARD_DURATION_UNITS.DAYS,
  },
  {
    id: 'invite',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    name: 'Invite your team',
    next: null,
    from: SEED_SENDER,
    subject: 'Bring your team along',
    html: '<p>Acme is better with the people you work with.</p>',
  },
  {
    id: 'nudge',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    name: 'Did you miss this?',
    next: null,
    from: SEED_SENDER,
    subject: 'Did you miss this, {{first_name}}?',
    html: '<p>Your account is ready whenever you are.</p>',
  },
]

const SEED_RECEIPT_TRIGGER: DashboardAutomationTrigger = {
  kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT,
  event: 'order.paid',
}

const SEED_RECEIPT_STEPS: DashboardAutomationStep[] = [
  {
    id: 'receipt',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    name: 'Receipt',
    next: 'wait_review',
    from: SEED_SENDER,
    template: 'monthly-receipt',
    variables: { MONTH: 'November', PRICE: '{{total}}' },
  },
  {
    id: 'wait_review',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.DELAY,
    next: 'review',
    amount: 3,
    unit: DASHBOARD_DURATION_UNITS.DAYS,
  },
  {
    id: 'review',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    name: 'How was it?',
    next: null,
    from: SEED_SENDER,
    subject: 'How was your order?',
    html: '<p>Tell us how order {{order_id}} went.</p>',
  },
]

const SEED_TRIAL_TRIGGER: DashboardAutomationTrigger = {
  kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.DATE,
  audienceId: 'aud_02',
  property: 'trial_ends_at',
  offsetDays: -7,
  time: '09:00',
}

const SEED_TRIAL_STEPS: DashboardAutomationStep[] = [
  {
    id: 'remind',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    name: 'Trial ends in a week',
    next: null,
    from: SEED_SENDER,
    subject: 'Your trial ends in 7 days',
    html: '<p>Pick a plan to keep sending.</p>',
  },
]

const SEED_DIGEST_TRIGGER: DashboardAutomationTrigger = {
  kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.SCHEDULE,
  audienceId: 'aud_01',
  every: DASHBOARD_SCHEDULE_INTERVALS.WEEK,
  days: [DASHBOARD_WEEKDAYS.MON],
  time: '09:00',
}

const SEED_DIGEST_STEPS: DashboardAutomationStep[] = [
  {
    id: 'digest',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    name: 'Weekly digest',
    next: null,
    from: 'Acme <news@mail.example.com>',
    subject: 'Your week at a glance',
    html: '<p>Hello {{first_name}}, here is what happened this week.</p>',
  },
]

const SEED_BOUNCE_TRIGGER: DashboardAutomationTrigger = {
  kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT,
  event: DASHBOARD_SYSTEM_EVENTS.EMAIL_BOUNCED,
}

const SEED_BOUNCE_STEPS: DashboardAutomationStep[] = [
  {
    id: 'stop_mail',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT,
    name: 'Stop writing to them',
    next: null,
    subscription: DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED,
    properties: { bounced: true },
  },
]

const SEED_WINBACK_TRIGGER: DashboardAutomationTrigger = {
  kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT,
  event: 'customer.quiet',
}

const SEED_WINBACK_STEPS: DashboardAutomationStep[] = [
  {
    id: 'offer',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    name: 'We miss you',
    next: 'wait_order',
    from: SEED_SENDER,
    subject: 'A little something to come back to',
    html: '<p>Here is 20% off your next order.</p>',
  },
  {
    id: 'wait_order',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT,
    name: 'Ordered within a week?',
    yes: null,
    no: 'last_call',
    event: 'order.paid',
    amount: 7,
    unit: DASHBOARD_DURATION_UNITS.DAYS,
  },
  {
    id: 'last_call',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    name: 'Last call',
    next: null,
    from: SEED_SENDER,
    subject: 'Your offer ends tonight',
    html: '<p>The 20% is gone at midnight.</p>',
  },
]

const SEED_TEAMS_TRIGGER: DashboardAutomationTrigger = {
  kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT,
  event: 'team.created',
}

const SEED_TEAMS_STEPS: DashboardAutomationStep[] = [
  {
    id: 'hello',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    name: 'Your team is set up',
    next: 'wait_day',
    from: SEED_SENDER,
    subject: 'Your team is ready',
    html: '<p>Invite the people you work with.</p>',
  },
  {
    id: 'wait_day',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.DELAY,
    next: 'tips',
    amount: 1,
    unit: DASHBOARD_DURATION_UNITS.DAYS,
  },
  {
    id: 'tips',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    name: 'Tips for teams',
    next: null,
    from: SEED_SENDER,
    subject: 'Three tips for teams',
    html: '<p>Share a domain, split the keys, watch the logs.</p>',
  },
]

const seedAutomation = (
  id: string,
  name: string,
  description: string,
  status: DashboardAutomationRow['status'],
  trigger: DashboardAutomationTrigger,
  settings: DashboardAutomationSettings,
  steps: DashboardAutomationStep[],
  age: number,
): DashboardSeedEntry<DashboardAutomationRow> => {
  const published = status !== DASHBOARD_AUTOMATION_STATUSES.DRAFT
  const paused = status === DASHBOARD_AUTOMATION_STATUSES.PAUSED
  return {
    id,
    name,
    description,
    status,
    pauseMode: paused ? DASHBOARD_PAUSE_MODES.HOLD : null,
    pausedReason: paused ? DASHBOARD_AUTOMATION_PAUSE_REASONS.MANUAL : null,
    pausedDetail: '',
    cancelBefore: null,
    trigger,
    settings,
    stepCount: steps.length,
    version: published ? 1 : 0,
    publishedAt: published ? age : null,
    changed: false,
    live: published
      ? {
          trigger,
          settings,
          waits: steps.flatMap((step) =>
            step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT && step.event
              ? [step.event]
              : [],
          ),
        }
      : null,
    age,
  }
}

export const DASHBOARD_SEED_AUTOMATIONS: DashboardSeedEntry<DashboardAutomationRow>[] = [
  seedAutomation(
    'auto_welcome',
    'Welcome series',
    'Greets people who sign up, then follows up on whether they opened it.',
    DASHBOARD_AUTOMATION_STATUSES.ACTIVE,
    SEED_WELCOME_TRIGGER,
    DASHBOARD_AUTOMATION_SETTINGS,
    SEED_WELCOME_STEPS,
    90 * SEED_DAY,
  ),
  seedAutomation(
    'auto_receipt',
    'Receipt follow-up',
    'Sends the receipt when an order is paid and asks how it went.',
    DASHBOARD_AUTOMATION_STATUSES.ACTIVE,
    SEED_RECEIPT_TRIGGER,
    SEED_TRANSACTIONAL,
    SEED_RECEIPT_STEPS,
    80 * SEED_DAY,
  ),
  seedAutomation(
    'auto_trial',
    'Trial ending reminder',
    'Reminds people a week before their trial ends.',
    DASHBOARD_AUTOMATION_STATUSES.ACTIVE,
    SEED_TRIAL_TRIGGER,
    DASHBOARD_AUTOMATION_SETTINGS,
    SEED_TRIAL_STEPS,
    70 * SEED_DAY,
  ),
  seedAutomation(
    'auto_digest',
    'Weekly digest',
    'Goes to the newsletter every Monday morning.',
    DASHBOARD_AUTOMATION_STATUSES.ACTIVE,
    SEED_DIGEST_TRIGGER,
    DASHBOARD_AUTOMATION_SETTINGS,
    SEED_DIGEST_STEPS,
    60 * SEED_DAY,
  ),
  seedAutomation(
    'auto_bounce',
    'Bounce cleanup',
    'Stops writing to an address once an email to it bounces.',
    DASHBOARD_AUTOMATION_STATUSES.DRAFT,
    SEED_BOUNCE_TRIGGER,
    SEED_TRANSACTIONAL,
    SEED_BOUNCE_STEPS,
    50 * SEED_DAY,
  ),
  seedAutomation(
    'auto_winback',
    'Win back quiet customers',
    'Offers a discount and waits a week for an order.',
    DASHBOARD_AUTOMATION_STATUSES.PAUSED,
    SEED_WINBACK_TRIGGER,
    DASHBOARD_AUTOMATION_SETTINGS,
    SEED_WINBACK_STEPS,
    40 * SEED_DAY,
  ),
  seedAutomation(
    'auto_teams',
    'Onboarding for teams',
    'Helps a new team get going.',
    DASHBOARD_AUTOMATION_STATUSES.DRAFT,
    SEED_TEAMS_TRIGGER,
    DASHBOARD_AUTOMATION_SETTINGS,
    SEED_TEAMS_STEPS,
    4 * SEED_DAY,
  ),
]

const SEED_STEPS: Record<string, DashboardAutomationStep[]> = {
  auto_welcome: SEED_WELCOME_STEPS,
  auto_receipt: SEED_RECEIPT_STEPS,
  auto_trial: SEED_TRIAL_STEPS,
  auto_digest: SEED_DIGEST_STEPS,
  auto_bounce: SEED_BOUNCE_STEPS,
  auto_winback: SEED_WINBACK_STEPS,
  auto_teams: SEED_TEAMS_STEPS,
}

export const DASHBOARD_SEED_FLOWS: DashboardSeedEntry<DashboardAutomationFlowRow>[] =
  DASHBOARD_SEED_AUTOMATIONS.flatMap((automation) => {
    const steps = SEED_STEPS[automation.id] ?? []
    return [
      {
        id: dashboardFlowId(automation.id, 0),
        automationId: automation.id,
        version: 0,
        steps,
        trigger: null,
        settings: null,
        publishedAt: null,
        age: automation.age,
      },
      ...(automation.version > 0
        ? [
            {
              id: dashboardFlowId(automation.id, 1),
              automationId: automation.id,
              version: 1,
              steps,
              trigger: automation.trigger,
              settings: automation.settings,
              publishedAt: automation.publishedAt,
              age: automation.age,
            },
          ]
        : []),
    ]
  })

const sent = (
  entered: number,
  delivered: number,
  opened: number,
  clicked: number,
): Partial<DashboardStepCounts> => ({
  ...DASHBOARD_STEP_NO_COUNTS,
  entered,
  done: entered,
  sent: entered,
  delivered,
  opened,
  clicked,
})

const passed = (entered: number, here: number): Partial<DashboardStepCounts> => ({
  ...DASHBOARD_STEP_NO_COUNTS,
  entered,
  here,
  done: entered - here,
})

const seedState = (
  id: string,
  counts: Partial<DashboardAutomationStateRow>,
  age: number,
): DashboardSeedEntry<DashboardAutomationStateRow> => ({
  id,
  ...DASHBOARD_AUTOMATION_NO_COUNTS,
  lastRunAt: null,
  steps: {},
  dueAt: null,
  sweepCursor: null,
  sweepDay: '',
  sweepLast: null,
  releasing: false,
  limitId: null,
  backfill: null,
  ...counts,
  age,
})

export const DASHBOARD_SEED_STATES: DashboardSeedEntry<DashboardAutomationStateRow>[] = [
  seedState(
    'auto_welcome',
    {
      entered: 2480,
      active: 312,
      completed: 1946,
      exited: 180,
      failed: 42,
      sent: 6352,
      lastRunAt: 2,
      steps: {
        welcome: sent(2480, 2452, 1518, 615),
        wait_open: passed(2480, 188),
        opened: { ...DASHBOARD_STEP_NO_COUNTS, entered: 2292, done: 2292, yes: 1392, no: 900 },
        guide: sent(1392, 1380, 752, 269),
        wait_guide: passed(1392, 124),
        invite: sent(1268, 1255, 602, 153),
        nudge: sent(900, 889, 202, 41),
      },
    },
    90 * SEED_DAY,
  ),
  seedState(
    'auto_receipt',
    {
      entered: 5310,
      active: 96,
      completed: 5102,
      failed: 112,
      sent: 10_412,
      lastRunAt: 8,
      steps: {
        receipt: sent(5310, 5281, 4104, 902),
        wait_review: passed(5198, 96),
        review: sent(5102, 5070, 2311, 418),
      },
    },
    80 * SEED_DAY,
  ),
  seedState(
    'auto_trial',
    {
      entered: 620,
      completed: 620,
      sent: 620,
      lastRunAt: SEED_HOUR,
      dueAt: -9 * SEED_HOUR,
      steps: { remind: sent(620, 611, 402, 141) },
    },
    70 * SEED_DAY,
  ),
  seedState(
    'auto_digest',
    {
      entered: 98_210,
      completed: 98_210,
      sent: 98_210,
      lastRunAt: 3 * SEED_DAY,
      dueAt: -4 * SEED_DAY,
      steps: { digest: sent(98_210, 96_802, 41_120, 9870) },
    },
    60 * SEED_DAY,
  ),
  seedState('auto_bounce', {}, 50 * SEED_DAY),
  seedState(
    'auto_winback',
    {
      entered: 1140,
      completed: 1088,
      exited: 52,
      sent: 1904,
      lastRunAt: 3 * SEED_DAY,
      steps: {
        offer: sent(1140, 1122, 498, 201),
        wait_order: { ...DASHBOARD_STEP_NO_COUNTS, entered: 1140, done: 1140, yes: 376, no: 764 },
        last_call: sent(764, 750, 221, 64),
      },
    },
    40 * SEED_DAY,
  ),
  seedState('auto_teams', {}, 4 * SEED_DAY),
]

const seedRun = (
  id: string,
  fields: Partial<DashboardAutomationRunRow>,
  age: number,
): DashboardSeedEntry<DashboardAutomationRunRow> => ({
  id,
  automationId: 'auto_welcome',
  version: 1,
  email: '',
  contactId: null,
  status: DASHBOARD_RUN_STATUSES.COMPLETED,
  stepId: null,
  dueAt: null,
  waitingSince: null,
  waitKey: null,
  matched: false,
  parked: null,
  activeKey: null,
  entryId: null,
  source: 'user.signed_up',
  data: {},
  waited: {},
  depth: 0,
  test: false,
  attempts: 0,
  reason: null,
  detail: '',
  finishedAt: null,
  log: [],
  loops: {},
  visits: {},
  ...fields,
  age,
})

export const DASHBOARD_SEED_RUNS: DashboardSeedEntry<DashboardAutomationRunRow>[] = [
  seedRun(
    'run_03',
    {
      email: 'katherine@example.com',
      status: DASHBOARD_RUN_STATUSES.FAILED,
      automationId: 'auto_receipt',
      source: 'order.paid',
      data: { order_id: '1038' },
      reason: DASHBOARD_RUN_REASONS.MISSING_VARIABLE,
      detail: 'No value for total. Send it in the data of the event, or set it on the step.',
      finishedAt: 5 * SEED_HOUR,
      log: [
        {
          id: 'receipt',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Receipt',
          outcome: DASHBOARD_STEP_OUTCOMES.FAILED,
          detail: 'No value for total. Send it in the data of the event, or set it on the step.',
          emailId: null,
          at: 5 * SEED_HOUR,
        },
      ],
    },
    5 * SEED_HOUR,
  ),
  seedRun(
    'run_02',
    {
      email: 'alan@example.com',
      status: DASHBOARD_RUN_STATUSES.WAITING,
      stepId: 'wait_open',
      dueAt: -SEED_DAY,
      waitingSince: SEED_DAY,
      activeKey: dashboardPersonKey(DASHBOARD_DEMO_WORKSPACE_ID, 'alan@example.com'),
      entryId: dashboardEntryId('auto_welcome', 'alan@example.com'),
      data: { first_name: 'Alan', plan: 'pro' },
      log: [
        {
          id: 'welcome',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Welcome to Acme',
          outcome: DASHBOARD_STEP_OUTCOMES.SENT,
          detail: '',
          emailId: null,
          at: SEED_DAY,
        },
        {
          id: 'wait_open',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.DELAY,
          name: 'Delay',
          outcome: DASHBOARD_STEP_OUTCOMES.WAITING,
          detail: '',
          emailId: null,
          at: SEED_DAY,
        },
      ],
    },
    SEED_DAY,
  ),
  seedRun(
    'run_01',
    {
      email: 'grace@example.com',
      data: { first_name: 'Grace', plan: 'free' },
      finishedAt: 3 * SEED_DAY,
      log: [
        {
          id: 'welcome',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Welcome to Acme',
          outcome: DASHBOARD_STEP_OUTCOMES.SENT,
          detail: '',
          emailId: null,
          at: 8 * SEED_DAY,
        },
        {
          id: 'wait_open',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.DELAY,
          name: 'Delay',
          outcome: DASHBOARD_STEP_OUTCOMES.WAITED,
          detail: '',
          emailId: null,
          at: 6 * SEED_DAY,
        },
        {
          id: 'opened',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION,
          name: 'Opened the welcome?',
          outcome: DASHBOARD_STEP_OUTCOMES.YES,
          detail: '',
          emailId: null,
          at: 6 * SEED_DAY,
        },
        {
          id: 'guide',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Getting started guide',
          outcome: DASHBOARD_STEP_OUTCOMES.SENT,
          detail: '',
          emailId: null,
          at: 6 * SEED_DAY,
        },
        {
          id: 'wait_guide',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.DELAY,
          name: 'Delay',
          outcome: DASHBOARD_STEP_OUTCOMES.WAITED,
          detail: '',
          emailId: null,
          at: 3 * SEED_DAY,
        },
        {
          id: 'invite',
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
          name: 'Invite your team',
          outcome: DASHBOARD_STEP_OUTCOMES.SENT,
          detail: '',
          emailId: null,
          at: 3 * SEED_DAY,
        },
      ],
    },
    8 * SEED_DAY,
  ),
]

export const DASHBOARD_SEED_ENTRIES: DashboardSeedEntry<DashboardAutomationEntryRow>[] = [
  {
    id: dashboardEntryId('auto_welcome', 'alan@example.com'),
    automationId: 'auto_welcome',
    email: 'alan@example.com',
    runId: 'run_02',
    freeAt: null,
    age: SEED_DAY,
  },
]

const seedEvent = (
  name: string,
  schema: DashboardEventRow['schema'],
  received: number,
  lastReceivedAt: number | null,
  age: number,
): DashboardSeedEntry<DashboardEventRow> => ({
  id: dashboardEventId(name),
  name,
  schema,
  received,
  lastReceivedAt,
  age,
})

export const DASHBOARD_SEED_EVENTS: DashboardSeedEntry<DashboardEventRow>[] = [
  seedEvent('user.signed_up', null, 2480, 2, 90 * SEED_DAY),
  seedEvent(
    'order.paid',
    { total: DASHBOARD_EVENT_FIELD_TYPES.NUMBER },
    5310,
    8,
    80 * SEED_DAY,
  ),
  seedEvent('customer.quiet', null, 1140, 3 * SEED_DAY, 40 * SEED_DAY),
  seedEvent('cart.abandoned', null, 0, null, 12 * SEED_DAY),
]

const seedReceipt = (
  id: string,
  name: string,
  email: string,
  data: Record<string, unknown>,
  started: number,
  age: number,
): DashboardSeedEntry<DashboardEventLogRow> => ({
  id,
  eventId: dashboardEventId(name),
  name,
  email,
  contactId: null,
  data,
  started,
  resumed: 0,
  exited: 0,
  age,
})

export const DASHBOARD_SEED_EVENT_LOGS: DashboardSeedEntry<DashboardEventLogRow>[] = [
  seedReceipt('rcp_03', 'order.paid', 'katherine@example.com', { order_id: '1038' }, 1, 5 * SEED_HOUR),
  seedReceipt(
    'rcp_02',
    'user.signed_up',
    'alan@example.com',
    { first_name: 'Alan', plan: 'pro' },
    1,
    SEED_DAY,
  ),
  seedReceipt(
    'rcp_01',
    'user.signed_up',
    'grace@example.com',
    { first_name: 'Grace', plan: 'free' },
    1,
    8 * SEED_DAY,
  ),
]

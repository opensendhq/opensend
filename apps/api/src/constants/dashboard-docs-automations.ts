import {
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_CAP_ACTIONS,
  DASHBOARD_CAP_SCOPES,
  DASHBOARD_CONDITION_KINDS,
  DASHBOARD_CONDITION_OPERATORS,
  DASHBOARD_DURATION_UNITS,
  DASHBOARD_WEEKDAYS,
} from '#api/constants/dashboard-automations'
import type {
  DashboardAutomationSettings,
  DashboardAutomationStep,
} from '#api/types/interfaces/dashboard-automations'

export const DASHBOARD_DOCS_SAMPLE_SENDER: string = 'Acme <hello@mail.example.com>'

export const DASHBOARD_DOCS_SHARES_STEPS: DashboardAutomationStep[] = [
  {
    id: 'test',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT,
    shares: [
      { name: 'Short', percent: 34, to: 'short' },
      { name: 'Long', percent: 33, to: 'long' },
      { name: 'Video', percent: 33, to: 'video' },
    ],
  },
  {
    id: 'short',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    from: DASHBOARD_DOCS_SAMPLE_SENDER,
    subject: 'Welcome',
    text: 'Glad you are here.',
    next: null,
  },
  {
    id: 'long',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    from: DASHBOARD_DOCS_SAMPLE_SENDER,
    subject: 'Welcome, and where to start',
    text: 'Here is everything you can do in your first week.',
    next: null,
  },
  {
    id: 'video',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    from: DASHBOARD_DOCS_SAMPLE_SENDER,
    subject: 'Welcome: a two-minute tour',
    text: 'Watch the tour, then try it yourself.',
    next: null,
  },
]

export const DASHBOARD_DOCS_LOOP_STEPS: DashboardAutomationStep[] = [
  {
    id: 'remind',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    from: DASHBOARD_DOCS_SAMPLE_SENDER,
    subject: 'Your trial is still on',
    text: 'Have you tried the reports yet?',
  },
  {
    id: 'pause',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.DELAY,
    amount: 2,
    unit: DASHBOARD_DURATION_UNITS.DAYS,
  },
  {
    id: 'paid',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION,
    conditions: [
      {
        kind: DASHBOARD_CONDITION_KINDS.CONTACT,
        field: 'plan',
        operator: DASHBOARD_CONDITION_OPERATORS.EQUALS,
        value: 'pro',
      },
    ],
    yes: null,
    no: 'again',
  },
  { id: 'again', kind: DASHBOARD_AUTOMATION_STEP_KINDS.LOOP, back: 'remind', times: 3, next: null },
]

export const DASHBOARD_DOCS_AI_STEPS: DashboardAutomationStep[] = [
  {
    id: 'sort',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.ASK_AI,
    prompt: 'Which team should answer this message? {{message}}',
    save: 'team',
    choices: ['billing', 'support'],
  },
  {
    id: 'route',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.BRANCH,
    branches: [
      {
        name: 'Billing',
        conditions: [
          {
            kind: DASHBOARD_CONDITION_KINDS.DATA,
            field: 'team',
            operator: DASHBOARD_CONDITION_OPERATORS.EQUALS,
            value: 'billing',
          },
        ],
        to: 'billing',
      },
      {
        name: 'Support',
        conditions: [
          {
            kind: DASHBOARD_CONDITION_KINDS.DATA,
            field: 'team',
            operator: DASHBOARD_CONDITION_OPERATORS.EQUALS,
            value: 'support',
          },
        ],
        to: 'support',
      },
    ],
    no: 'support',
  },
  {
    id: 'billing',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    from: DASHBOARD_DOCS_SAMPLE_SENDER,
    subject: 'Billing has your message',
    text: 'Someone from billing answers within a day.',
    next: null,
  },
  {
    id: 'support',
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    from: DASHBOARD_DOCS_SAMPLE_SENDER,
    subject: 'Support has your message',
    text: 'Someone from support answers within a day.',
    next: null,
  },
]

export const DASHBOARD_DOCS_CAP_SETTINGS: Partial<DashboardAutomationSettings> = {
  window: {
    days: [
      DASHBOARD_WEEKDAYS.MON,
      DASHBOARD_WEEKDAYS.TUE,
      DASHBOARD_WEEKDAYS.WED,
      DASHBOARD_WEEKDAYS.THU,
      DASHBOARD_WEEKDAYS.FRI,
    ],
    from: '09:00',
    to: '18:00',
  },
  timezoneProperty: 'timezone',
  frequencyCap: {
    emails: 2,
    within: 1,
    unit: DASHBOARD_DURATION_UNITS.DAYS,
    scope: DASHBOARD_CAP_SCOPES.WORKSPACE,
    action: DASHBOARD_CAP_ACTIONS.WAIT,
  },
}

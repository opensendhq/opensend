import {
  DASHBOARD_EDITOR_FIELD_KINDS,
  DASHBOARD_EDITOR_MODEL_OPTIONS,
  DASHBOARD_EDITOR_SOURCES,
  DASHBOARD_EDITOR_STEP_CONDITIONS,
  DASHBOARD_EDITOR_TRIGGER_CONDITIONS,
  DASHBOARD_EDITOR_WAIT_CONDITIONS,
} from '@/constants/dashboard-automation-editor'
import type {
  DashboardEditorField,
  DashboardEditorLists,
} from '@/types/interfaces/dashboard-automation-editor'
import type { DashboardEditorValues } from '@/types/types/dashboard-automation-editor'
import type { DesignSystemOption } from '@/types/interfaces/design-system'
import { DASHBOARD_NAME_MAX, DASHBOARD_TEXT_MAX } from '@repo/api/constants/dashboard'
import { editorAiAllowance } from '@/constants/dashboard-automation-editor-copy'
import {
  DASHBOARD_AI_CALLS_PER_DAY,
  DASHBOARD_AI_PROMPT_MAX,
  DASHBOARD_AUTOMATION_AMOUNT_MAX,
  DASHBOARD_AUTOMATION_DAYS_MAX,
  DASHBOARD_AUTOMATION_LOOP_MAX,
  DASHBOARD_AUTOMATION_MONTH_DAY_MAX,
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_AUTOMATION_TRIGGER_KINDS,
  DASHBOARD_DURATION_UNITS,
  DASHBOARD_SCHEDULE_INTERVALS,
} from '@repo/api/constants/dashboard-automations'
import { DASHBOARD_CONTACT_STATUSES } from '@repo/api/constants/dashboard-sets'
import type {
  DashboardAutomationStepKind,
  DashboardAutomationTriggerKind,
} from '@repo/api/types/types/dashboard-automations'

export const DASHBOARD_EDITOR_UNIT_OPTIONS: DesignSystemOption[] = [
  { value: DASHBOARD_DURATION_UNITS.MINUTES, label: 'Minutes', description: '' },
  { value: DASHBOARD_DURATION_UNITS.HOURS, label: 'Hours', description: '' },
  { value: DASHBOARD_DURATION_UNITS.DAYS, label: 'Days', description: '' },
  { value: DASHBOARD_DURATION_UNITS.WEEKS, label: 'Weeks', description: '' },
]

export const DASHBOARD_EDITOR_INTERVAL_OPTIONS: DesignSystemOption[] = [
  { value: DASHBOARD_SCHEDULE_INTERVALS.DAY, label: 'Every day', description: '' },
  { value: DASHBOARD_SCHEDULE_INTERVALS.WEEK, label: 'Every week', description: '' },
  { value: DASHBOARD_SCHEDULE_INTERVALS.MONTH, label: 'Every month', description: '' },
]

export const DASHBOARD_EDITOR_TRIGGER_OPTIONS: DesignSystemOption[] = [
  {
    value: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT,
    label: 'An event',
    description: 'One you send, or a built-in one.',
  },
  {
    value: DASHBOARD_AUTOMATION_TRIGGER_KINDS.SCHEDULE,
    label: 'A schedule',
    description: 'A time that repeats, for an audience.',
  },
  {
    value: DASHBOARD_AUTOMATION_TRIGGER_KINDS.DATE,
    label: 'A date on the contact',
    description: 'Such as the end of a trial.',
  },
  {
    value: DASHBOARD_AUTOMATION_TRIGGER_KINDS.MANUAL,
    label: 'Only by hand',
    description: 'When you enrol someone.',
  },
]

export const DASHBOARD_EDITOR_SUBSCRIPTION_OPTIONS: DesignSystemOption[] = [
  { value: DASHBOARD_CONTACT_STATUSES.SUBSCRIBED, label: 'Subscribe them', description: '' },
  { value: DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED, label: 'Unsubscribe them', description: '' },
]

export const DASHBOARD_EDITOR_NAME_FIELD: DashboardEditorField = {
  id: 'name',
  key: 'name',
  kind: DASHBOARD_EDITOR_FIELD_KINDS.TEXT,
  label: 'Name',
  hint: 'Shown on the canvas and in the runs.',
  limit: DASHBOARD_NAME_MAX,
}

export const DASHBOARD_EDITOR_TRIGGER_KIND_FIELD: DashboardEditorField = {
  id: 'kind',
  key: 'kind',
  kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
  label: 'Starts with',
  options: DASHBOARD_EDITOR_TRIGGER_OPTIONS,
}

const audienceField = (hint: string, none?: string): DashboardEditorField => ({
  id: 'audienceId',
  key: 'audienceId',
  kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
  label: 'Audience',
  hint,
  placeholder: 'Choose an audience',
  source: DASHBOARD_EDITOR_SOURCES.AUDIENCES,
  none,
})

const datedWait = (values: DashboardEditorValues): boolean =>
  typeof values.date === 'string' && values.date.trim() !== ''

const topicOffered = (values: DashboardEditorValues, lists: DashboardEditorLists): boolean =>
  lists.options[DASHBOARD_EDITOR_SOURCES.TOPICS].length > 0 || typeof values.topicId === 'string'

const timeField = (label: string): DashboardEditorField => ({
  id: 'time',
  key: 'time',
  kind: DASHBOARD_EDITOR_FIELD_KINDS.TIME,
  label,
  hint: 'In the time zone of the automation.',
})

const noteField = (label: string): DashboardEditorField => ({
  id: 'note',
  key: 'kind',
  kind: DASHBOARD_EDITOR_FIELD_KINDS.NOTE,
  label,
})

export const DASHBOARD_EDITOR_STEP_FIELDS: Record<
  DashboardAutomationStepKind,
  DashboardEditorField[]
> = {
  [DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL]: [
    {
      id: 'from',
      key: 'from',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.TEXT,
      label: 'From',
      hint: 'On a verified domain of this workspace.',
      placeholder: 'Acme <hello@mail.example.com>',
      limit: DASHBOARD_TEXT_MAX,
    },
    {
      id: 'subject',
      key: 'subject',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.TEXT,
      label: 'Subject',
      hint: 'Slots such as {{first_name}} are filled in. With a template, leave it empty to use its subject.',
      placeholder: 'Welcome, {{first_name}}',
      limit: DASHBOARD_TEXT_MAX,
    },
    {
      id: 'content',
      key: 'template',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.CONTENT,
      label: 'Message',
    },
    {
      id: 'replyTo',
      key: 'replyTo',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.TEXT,
      label: 'Reply to',
      hint: 'Where answers go. Empty: the address of the template, then the default of the workspace.',
      placeholder: 'support@example.com',
      limit: DASHBOARD_TEXT_MAX,
    },
    {
      id: 'topicId',
      key: 'topicId',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: 'Topic',
      hint: 'A person who does not get the topic is skipped here and the run goes on. The unsubscribe link takes them out of this topic only.',
      source: DASHBOARD_EDITOR_SOURCES.TOPICS,
      none: 'No topic',
      shown: topicOffered,
      demo: 'step-topic',
    },
    {
      id: 'to',
      key: 'to',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.TEXT,
      label: 'Send to someone else',
      hint: 'Empty to write to the person of the run. An address here gets no unsubscribe link, and a topic is not applied.',
      placeholder: 'team@example.com',
      limit: DASHBOARD_TEXT_MAX,
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.DELAY]: [
    {
      id: 'amount',
      key: 'amount',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.NUMBER,
      label: 'Wait for',
      min: 1,
      max: DASHBOARD_AUTOMATION_AMOUNT_MAX,
    },
    {
      id: 'unit',
      key: 'unit',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: 'Unit',
      placeholder: 'Choose a unit',
      options: DASHBOARD_EDITOR_UNIT_OPTIONS,
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL]: [
    {
      id: 'date',
      key: 'date',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.TEXT,
      label: 'A date to wait for',
      hint: 'A date, or a slot that holds one, such as {{starts_at}}. Empty to wait for a time of day.',
      placeholder: '{{starts_at}}',
      limit: DASHBOARD_TEXT_MAX,
    },
    {
      id: 'amount',
      key: 'amount',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.NUMBER,
      label: 'Go on this long',
      hint: 'Empty to go on at the date itself.',
      min: 1,
      max: DASHBOARD_AUTOMATION_AMOUNT_MAX,
      shown: datedWait,
    },
    {
      id: 'unit',
      key: 'unit',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: 'Unit',
      options: DASHBOARD_EDITOR_UNIT_OPTIONS,
      none: 'At the date',
      shown: datedWait,
    },
    {
      id: 'before',
      key: 'before',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SWITCH,
      label: 'Before the date',
      hint: 'Off goes on that long after it.',
      shown: (values) => datedWait(values) && values.amount !== undefined,
    },
    {
      ...timeField('Go on at'),
      hint: 'In the time zone of the automation. With a date, used when the date has no time.',
    },
    {
      id: 'days',
      key: 'days',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.WEEKDAYS,
      label: 'On these days',
      hint: 'With none picked it goes on any day.',
      shown: (values) => !datedWait(values),
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT]: [
    {
      id: 'event',
      key: 'event',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.EVENT,
      label: 'Event to wait for',
      hint: 'It has to be about the person of the run.',
    },
    {
      id: 'amount',
      key: 'amount',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.NUMBER,
      label: 'Give up after',
      hint: 'Without a limit the run waits up to a year.',
      min: 1,
      max: DASHBOARD_AUTOMATION_AMOUNT_MAX,
    },
    {
      id: 'unit',
      key: 'unit',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: 'Unit',
      options: DASHBOARD_EDITOR_UNIT_OPTIONS,
      none: 'No limit',
    },
    {
      id: 'conditions',
      key: 'conditions',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.CONDITIONS,
      label: 'Only when the event passes',
      hint: 'Data reads the event that arrives. A value can hold a slot such as {{order_id}}.',
      scope: DASHBOARD_EDITOR_WAIT_CONDITIONS,
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION]: [
    {
      id: 'conditions',
      key: 'conditions',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.CONDITIONS,
      label: 'Conditions',
      hint: 'When they hold the run takes the Yes path.',
      scope: DASHBOARD_EDITOR_STEP_CONDITIONS,
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.BRANCH]: [
    {
      id: 'branches',
      key: 'branches',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.BRANCHES,
      label: 'Paths',
      hint: 'A run takes the first path that fits, from the top, and Otherwise when none does.',
      scope: DASHBOARD_EDITOR_STEP_CONDITIONS,
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT]: [
    {
      id: 'shares',
      key: 'shares',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SHARES,
      label: 'Shares',
      hint: 'Each person lands in one share at random, and always in the same one. The shares add up to 100.',
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.ASK_AI]: [
    {
      id: 'prompt',
      key: 'prompt',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.LONG,
      label: 'What to ask',
      hint: 'Slots such as {{first_name}} are filled in. The model sees this text and nothing else.',
      placeholder: 'Write one friendly opening line for {{first_name}}, who just bought {{product}}.',
      limit: DASHBOARD_AI_PROMPT_MAX,
    },
    {
      id: 'save',
      key: 'save',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.KEY,
      label: 'Save the answer as',
      hint: 'Later steps use it as a slot, such as {{opening_line}}, and a condition reads it as data.',
      placeholder: 'opening_line',
    },
    {
      id: 'choices',
      key: 'choices',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.CHOICES,
      label: 'Choices',
      hint: 'Empty keeps what the model writes. With choices it picks one, saved as written here, so a branch after this step can follow it.',
    },
    {
      id: 'model',
      key: 'model',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: 'Model',
      hint: 'The fast one suits short answers and choices.',
      placeholder: 'Standard',
      options: DASHBOARD_EDITOR_MODEL_OPTIONS,
    },
    noteField(editorAiAllowance(DASHBOARD_AI_CALLS_PER_DAY)),
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.LOOP]: [
    {
      id: 'back',
      key: 'back',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: 'Go back to',
      hint: 'A step before this loop. Every way from it back here needs a wait, such as a delay.',
      placeholder: 'Choose a step',
      source: DASHBOARD_EDITOR_SOURCES.LOOP_STEPS,
    },
    {
      id: 'times',
      key: 'times',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.NUMBER,
      label: 'Times to go back',
      hint: 'From 1 to 100. Then the run goes on below the loop.',
      min: 1,
      max: DASHBOARD_AUTOMATION_LOOP_MAX,
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT]: [
    {
      id: 'firstName',
      key: 'firstName',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.TEXT,
      label: 'First name',
      placeholder: '{{first_name}}',
      limit: DASHBOARD_NAME_MAX,
    },
    {
      id: 'lastName',
      key: 'lastName',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.TEXT,
      label: 'Last name',
      placeholder: '{{last_name}}',
      limit: DASHBOARD_NAME_MAX,
    },
    {
      id: 'subscription',
      key: 'subscription',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: 'Subscription',
      options: DASHBOARD_EDITOR_SUBSCRIPTION_OPTIONS,
      none: 'Leave as it is',
    },
    {
      id: 'properties',
      key: 'properties',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.PROPERTIES,
      label: 'Properties',
      hint: 'One name=value a line. An empty value removes the property.',
      placeholder: 'plan=pro',
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.DELETE_CONTACT]: [
    noteField('Deletes the contact for good and ends the run. Nothing can follow it.'),
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.ADD_TO_AUDIENCE]: [
    audienceField('A contact is made there for the person, unless one exists.'),
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.REMOVE_FROM_AUDIENCE]: [
    audienceField('Their contact in that audience is deleted.'),
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.WEBHOOK]: [
    {
      id: 'webhookId',
      key: 'webhookId',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: 'Webhook',
      hint: 'It gets a signed automation.step event with the data of the run.',
      placeholder: 'Choose a webhook',
      source: DASHBOARD_EDITOR_SOURCES.WEBHOOKS,
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EVENT]: [
    {
      id: 'event',
      key: 'event',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.EVENT,
      label: 'Event to send',
      hint: 'A name of your own. It starts the automations that listen for it and ends their waits.',
      placeholder: 'trial.converted',
      source: DASHBOARD_EDITOR_SOURCES.OWN_EVENTS,
    },
    {
      id: 'data',
      key: 'data',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.PROPERTIES,
      label: 'Data to send with it',
      hint: 'One name=value a line. A value can hold a slot, such as plan={{plan}}.',
      placeholder: 'plan={{plan}}',
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.EXIT]: [
    noteField('Ends the run here. It counts as left early.'),
  ],
}

export const DASHBOARD_EDITOR_TRIGGER_FIELDS: Record<
  DashboardAutomationTriggerKind,
  DashboardEditorField[]
> = {
  [DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT]: [
    {
      id: 'event',
      key: 'event',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.EVENT,
      label: 'Event',
      hint: 'A name of your own that you send, or one of the built-in events.',
    },
    audienceField('Limits the automation to contacts of one audience.', 'Any address'),
    {
      id: 'conditions',
      key: 'conditions',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.CONDITIONS,
      label: 'Only when',
      hint: 'Tests the event and the person have to pass to start a run.',
      scope: DASHBOARD_EDITOR_TRIGGER_CONDITIONS,
    },
  ],
  [DASHBOARD_AUTOMATION_TRIGGER_KINDS.SCHEDULE]: [
    audienceField('Everyone subscribed in it enters each time.'),
    {
      id: 'every',
      key: 'every',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: 'Repeats',
      placeholder: 'Choose how often',
      options: DASHBOARD_EDITOR_INTERVAL_OPTIONS,
    },
    timeField('At'),
    {
      id: 'days',
      key: 'days',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.WEEKDAYS,
      label: 'On these days',
      shown: (values) => values.every === DASHBOARD_SCHEDULE_INTERVALS.WEEK,
    },
    {
      id: 'dayOfMonth',
      key: 'dayOfMonth',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.NUMBER,
      label: 'Day of the month',
      hint: 'From 1 to 28, so every month has it.',
      min: 1,
      max: DASHBOARD_AUTOMATION_MONTH_DAY_MAX,
      shown: (values) => values.every === DASHBOARD_SCHEDULE_INTERVALS.MONTH,
    },
  ],
  [DASHBOARD_AUTOMATION_TRIGGER_KINDS.DATE]: [
    audienceField('Its contacts are checked once a day.'),
    {
      id: 'property',
      key: 'property',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.KEY,
      label: 'Property that holds the date',
      hint: 'A contact property with a date such as 2026-12-24.',
      placeholder: 'trial_ends_at',
    },
    {
      id: 'offsetDays',
      key: 'offsetDays',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.NUMBER,
      label: 'Days after the date',
      hint: 'A negative number starts before the date. Empty or 0 starts on the day.',
      min: -DASHBOARD_AUTOMATION_DAYS_MAX,
      max: DASHBOARD_AUTOMATION_DAYS_MAX,
    },
    timeField('At'),
    {
      id: 'yearly',
      key: 'yearly',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SWITCH,
      label: 'Every year',
      hint: 'Starts on that day each year, as for a birthday.',
    },
  ],
  [DASHBOARD_AUTOMATION_TRIGGER_KINDS.MANUAL]: [
    noteField(
      'Nothing starts it by itself. Enrol people from the menu, over the API or with an agent.',
    ),
  ],
}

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
import { m } from '@repo/messages/paraglide/messages'

export const DASHBOARD_EDITOR_UNIT_OPTIONS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_DURATION_UNITS.MINUTES,
    label: m['dashboard.automationEditorFields.editorUnitOptions.minutes.label'](),
    description: '',
  },
  {
    value: DASHBOARD_DURATION_UNITS.HOURS,
    label: m['dashboard.automationEditorFields.editorUnitOptions.hours.label'](),
    description: '',
  },
  {
    value: DASHBOARD_DURATION_UNITS.DAYS,
    label: m['dashboard.automationEditorFields.editorUnitOptions.days.label'](),
    description: '',
  },
  {
    value: DASHBOARD_DURATION_UNITS.WEEKS,
    label: m['dashboard.automationEditorFields.editorUnitOptions.weeks.label'](),
    description: '',
  },
]

export const DASHBOARD_EDITOR_INTERVAL_OPTIONS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_SCHEDULE_INTERVALS.DAY,
    label: m['dashboard.automationEditorFields.editorIntervalOptions.day.label'](),
    description: '',
  },
  {
    value: DASHBOARD_SCHEDULE_INTERVALS.WEEK,
    label: m['dashboard.automationEditorFields.editorIntervalOptions.week.label'](),
    description: '',
  },
  {
    value: DASHBOARD_SCHEDULE_INTERVALS.MONTH,
    label: m['dashboard.automationEditorFields.editorIntervalOptions.month.label'](),
    description: '',
  },
]

export const DASHBOARD_EDITOR_TRIGGER_OPTIONS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT,
    label: m['dashboard.automationEditorFields.editorTriggerOptions.event.label'](),
    description: m['dashboard.automationEditorFields.editorTriggerOptions.event.description'](),
  },
  {
    value: DASHBOARD_AUTOMATION_TRIGGER_KINDS.SCHEDULE,
    label: m['dashboard.automationEditorFields.editorTriggerOptions.schedule.label'](),
    description: m['dashboard.automationEditorFields.editorTriggerOptions.schedule.description'](),
  },
  {
    value: DASHBOARD_AUTOMATION_TRIGGER_KINDS.DATE,
    label: m['dashboard.automationEditorFields.editorTriggerOptions.date.label'](),
    description: m['dashboard.automationEditorFields.editorTriggerOptions.date.description'](),
  },
  {
    value: DASHBOARD_AUTOMATION_TRIGGER_KINDS.MANUAL,
    label: m['dashboard.automationEditorFields.editorTriggerOptions.manual.label'](),
    description: m['dashboard.automationEditorFields.editorTriggerOptions.manual.description'](),
  },
]

export const DASHBOARD_EDITOR_SUBSCRIPTION_OPTIONS = (): DesignSystemOption[] => [
  {
    value: DASHBOARD_CONTACT_STATUSES.SUBSCRIBED,
    label: m['dashboard.automationEditorFields.editorSubscriptionOptions.subscribed.label'](),
    description: '',
  },
  {
    value: DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED,
    label: m['dashboard.automationEditorFields.editorSubscriptionOptions.unsubscribed.label'](),
    description: '',
  },
]

export const DASHBOARD_EDITOR_NAME_FIELD = (): DashboardEditorField => ({
  id: 'name',
  key: 'name',
  kind: DASHBOARD_EDITOR_FIELD_KINDS.TEXT,
  label: m['dashboard.automationEditorFields.editorNameField.label'](),
  hint: m['dashboard.automationEditorFields.editorNameField.hint'](),
  limit: DASHBOARD_NAME_MAX,
})

export const DASHBOARD_EDITOR_TRIGGER_KIND_FIELD = (): DashboardEditorField => ({
  id: 'kind',
  key: 'kind',
  kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
  label: m['dashboard.automationEditorFields.editorTriggerKindField.label'](),
  options: DASHBOARD_EDITOR_TRIGGER_OPTIONS(),
})

const audienceField = (hint: string, none?: string): DashboardEditorField => ({
  id: 'audienceId',
  key: 'audienceId',
  kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
  label: m['dashboard.automationEditorFields.audienceField.label'](),
  hint,
  placeholder: m['dashboard.automationEditorFields.audienceField.placeholder'](),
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
  hint: m['dashboard.automationEditorFields.timeField.hint'](),
})

const noteField = (label: string): DashboardEditorField => ({
  id: 'note',
  key: 'kind',
  kind: DASHBOARD_EDITOR_FIELD_KINDS.NOTE,
  label,
})

export const DASHBOARD_EDITOR_STEP_FIELDS = (): Record<
  DashboardAutomationStepKind,
  DashboardEditorField[]
> => ({
  [DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL]: [
    {
      id: 'from',
      key: 'from',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.TEXT,
      label: m['dashboard.automationEditorFields.editorStepFields.sendEmail.from.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.sendEmail.from.hint'](),
      placeholder: m['dashboard.automationEditorFields.editorStepFields.sendEmail.from.placeholder'](),
      limit: DASHBOARD_TEXT_MAX,
    },
    {
      id: 'subject',
      key: 'subject',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.TEXT,
      label: m['dashboard.automationEditorFields.editorStepFields.sendEmail.subject.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.sendEmail.subject.hint'](),
      placeholder: m['dashboard.automationEditorFields.editorStepFields.sendEmail.subject.placeholder'](),
      limit: DASHBOARD_TEXT_MAX,
    },
    {
      id: 'content',
      key: 'template',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.CONTENT,
      label: m['dashboard.automationEditorFields.editorStepFields.sendEmail.content.label'](),
    },
    {
      id: 'replyTo',
      key: 'replyTo',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.TEXT,
      label: m['dashboard.automationEditorFields.editorStepFields.sendEmail.replyTo.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.sendEmail.replyTo.hint'](),
      placeholder: m['dashboard.automationEditorFields.editorStepFields.sendEmail.replyTo.placeholder'](),
      limit: DASHBOARD_TEXT_MAX,
    },
    {
      id: 'topicId',
      key: 'topicId',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: m['dashboard.automationEditorFields.editorStepFields.sendEmail.topicId.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.sendEmail.topicId.hint'](),
      source: DASHBOARD_EDITOR_SOURCES.TOPICS,
      none: m['dashboard.automationEditorFields.editorStepFields.sendEmail.topicId.none'](),
      shown: topicOffered,
      demo: 'step-topic',
    },
    {
      id: 'to',
      key: 'to',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.TEXT,
      label: m['dashboard.automationEditorFields.editorStepFields.sendEmail.to.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.sendEmail.to.hint'](),
      placeholder: m['dashboard.automationEditorFields.editorStepFields.sendEmail.to.placeholder'](),
      limit: DASHBOARD_TEXT_MAX,
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.DELAY]: [
    {
      id: 'amount',
      key: 'amount',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.NUMBER,
      label: m['dashboard.automationEditorFields.editorStepFields.delay.amount.label'](),
      min: 1,
      max: DASHBOARD_AUTOMATION_AMOUNT_MAX,
    },
    {
      id: 'unit',
      key: 'unit',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: m['dashboard.automationEditorFields.editorStepFields.delay.unit.label'](),
      placeholder: m['dashboard.automationEditorFields.editorStepFields.delay.unit.placeholder'](),
      options: DASHBOARD_EDITOR_UNIT_OPTIONS(),
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL]: [
    {
      id: 'date',
      key: 'date',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.TEXT,
      label: m['dashboard.automationEditorFields.editorStepFields.waitUntil.0.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.waitUntil.0.hint'](),
      placeholder: '{{starts_at}}',
      limit: DASHBOARD_TEXT_MAX,
    },
    {
      id: 'amount',
      key: 'amount',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.NUMBER,
      label: m['dashboard.automationEditorFields.editorStepFields.waitUntil.1.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.waitUntil.1.hint'](),
      min: 1,
      max: DASHBOARD_AUTOMATION_AMOUNT_MAX,
      shown: datedWait,
    },
    {
      id: 'unit',
      key: 'unit',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: m['dashboard.automationEditorFields.editorStepFields.waitUntil.2.label'](),
      options: DASHBOARD_EDITOR_UNIT_OPTIONS(),
      none: m['dashboard.automationEditorFields.editorStepFields.waitUntil.2.none'](),
      shown: datedWait,
    },
    {
      id: 'before',
      key: 'before',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SWITCH,
      label: m['dashboard.automationEditorFields.editorStepFields.waitUntil.3.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.waitUntil.3.hint'](),
      shown: (values) => datedWait(values) && values.amount !== undefined,
    },
    {
      ...timeField(m['dashboard.automationEditorFields.editorStepFields.waitUntil.4.timeField']()),
      hint: m['dashboard.automationEditorFields.editorStepFields.waitUntil.4.hint'](),
    },
    {
      id: 'days',
      key: 'days',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.WEEKDAYS,
      label: m['dashboard.automationEditorFields.editorStepFields.waitUntil.5.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.waitUntil.5.hint'](),
      shown: (values) => !datedWait(values),
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT]: [
    {
      id: 'event',
      key: 'event',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.EVENT,
      label: m['dashboard.automationEditorFields.editorStepFields.waitForEvent.event.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.waitForEvent.event.hint'](),
    },
    {
      id: 'amount',
      key: 'amount',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.NUMBER,
      label: m['dashboard.automationEditorFields.editorStepFields.waitForEvent.amount.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.waitForEvent.amount.hint'](),
      min: 1,
      max: DASHBOARD_AUTOMATION_AMOUNT_MAX,
    },
    {
      id: 'unit',
      key: 'unit',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: m['dashboard.automationEditorFields.editorStepFields.waitForEvent.unit.label'](),
      options: DASHBOARD_EDITOR_UNIT_OPTIONS(),
      none: m['dashboard.automationEditorFields.editorStepFields.waitForEvent.unit.none'](),
    },
    {
      id: 'conditions',
      key: 'conditions',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.CONDITIONS,
      label: m['dashboard.automationEditorFields.editorStepFields.waitForEvent.conditions.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.waitForEvent.conditions.hint'](),
      scope: DASHBOARD_EDITOR_WAIT_CONDITIONS,
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION]: [
    {
      id: 'conditions',
      key: 'conditions',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.CONDITIONS,
      label: m['dashboard.automationEditorFields.editorStepFields.condition.conditions.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.condition.conditions.hint'](),
      scope: DASHBOARD_EDITOR_STEP_CONDITIONS,
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.BRANCH]: [
    {
      id: 'branches',
      key: 'branches',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.BRANCHES,
      label: m['dashboard.automationEditorFields.editorStepFields.branch.branches.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.branch.branches.hint'](),
      scope: DASHBOARD_EDITOR_STEP_CONDITIONS,
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT]: [
    {
      id: 'shares',
      key: 'shares',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SHARES,
      label: m['dashboard.automationEditorFields.editorStepFields.split.shares.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.split.shares.hint'](),
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.ASK_AI]: [
    {
      id: 'prompt',
      key: 'prompt',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.LONG,
      label: m['dashboard.automationEditorFields.editorStepFields.askAi.0.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.askAi.0.hint'](),
      placeholder: m['dashboard.automationEditorFields.editorStepFields.askAi.0.placeholder'](),
      limit: DASHBOARD_AI_PROMPT_MAX,
    },
    {
      id: 'save',
      key: 'save',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.KEY,
      label: m['dashboard.automationEditorFields.editorStepFields.askAi.1.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.askAi.1.hint'](),
      placeholder: 'opening_line',
    },
    {
      id: 'choices',
      key: 'choices',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.CHOICES,
      label: m['dashboard.automationEditorFields.editorStepFields.askAi.2.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.askAi.2.hint'](),
    },
    {
      id: 'model',
      key: 'model',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: m['dashboard.automationEditorFields.editorStepFields.askAi.3.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.askAi.3.hint'](),
      placeholder: m['dashboard.automationEditorFields.editorStepFields.askAi.3.placeholder'](),
      options: DASHBOARD_EDITOR_MODEL_OPTIONS(),
    },
    noteField(editorAiAllowance(DASHBOARD_AI_CALLS_PER_DAY)),
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.LOOP]: [
    {
      id: 'back',
      key: 'back',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: m['dashboard.automationEditorFields.editorStepFields.loop.back.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.loop.back.hint'](),
      placeholder: m['dashboard.automationEditorFields.editorStepFields.loop.back.placeholder'](),
      source: DASHBOARD_EDITOR_SOURCES.LOOP_STEPS,
    },
    {
      id: 'times',
      key: 'times',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.NUMBER,
      label: m['dashboard.automationEditorFields.editorStepFields.loop.times.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.loop.times.hint'](),
      min: 1,
      max: DASHBOARD_AUTOMATION_LOOP_MAX,
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT]: [
    {
      id: 'firstName',
      key: 'firstName',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.TEXT,
      label: m['dashboard.automationEditorFields.editorStepFields.updateContact.firstName.label'](),
      placeholder: '{{first_name}}',
      limit: DASHBOARD_NAME_MAX,
    },
    {
      id: 'lastName',
      key: 'lastName',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.TEXT,
      label: m['dashboard.automationEditorFields.editorStepFields.updateContact.lastName.label'](),
      placeholder: '{{last_name}}',
      limit: DASHBOARD_NAME_MAX,
    },
    {
      id: 'subscription',
      key: 'subscription',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: m['dashboard.automationEditorFields.editorStepFields.updateContact.subscription.label'](),
      options: DASHBOARD_EDITOR_SUBSCRIPTION_OPTIONS(),
      none: m['dashboard.automationEditorFields.editorStepFields.updateContact.subscription.none'](),
    },
    {
      id: 'properties',
      key: 'properties',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.PROPERTIES,
      label: m['dashboard.automationEditorFields.editorStepFields.updateContact.properties.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.updateContact.properties.hint'](),
      placeholder: 'plan=pro',
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.DELETE_CONTACT]: [
    noteField(m['dashboard.automationEditorFields.editorStepFields.deleteContact.0.noteField']()),
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.ADD_TO_AUDIENCE]: [
    audienceField(m['dashboard.automationEditorFields.editorStepFields.addToAudience.0.audienceField']()),
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.REMOVE_FROM_AUDIENCE]: [
    audienceField(m['dashboard.automationEditorFields.editorStepFields.removeFromAudience.0.audienceField']()),
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.WEBHOOK]: [
    {
      id: 'webhookId',
      key: 'webhookId',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: m['dashboard.automationEditorFields.editorStepFields.webhook.webhookId.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.webhook.webhookId.hint'](),
      placeholder: m['dashboard.automationEditorFields.editorStepFields.webhook.webhookId.placeholder'](),
      source: DASHBOARD_EDITOR_SOURCES.WEBHOOKS,
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EVENT]: [
    {
      id: 'event',
      key: 'event',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.EVENT,
      label: m['dashboard.automationEditorFields.editorStepFields.sendEvent.event.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.sendEvent.event.hint'](),
      placeholder: 'trial.converted',
      source: DASHBOARD_EDITOR_SOURCES.OWN_EVENTS,
    },
    {
      id: 'data',
      key: 'data',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.PROPERTIES,
      label: m['dashboard.automationEditorFields.editorStepFields.sendEvent.data.label'](),
      hint: m['dashboard.automationEditorFields.editorStepFields.sendEvent.data.hint'](),
      placeholder: 'plan={{plan}}',
    },
  ],
  [DASHBOARD_AUTOMATION_STEP_KINDS.EXIT]: [
    noteField(m['dashboard.automationEditorFields.editorStepFields.exit.0.noteField']()),
  ],
})

export const DASHBOARD_EDITOR_TRIGGER_FIELDS = (): Record<
  DashboardAutomationTriggerKind,
  DashboardEditorField[]
> => ({
  [DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT]: [
    {
      id: 'event',
      key: 'event',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.EVENT,
      label: m['dashboard.automationEditorFields.editorTriggerFields.event.0.label'](),
      hint: m['dashboard.automationEditorFields.editorTriggerFields.event.0.hint'](),
    },
    audienceField(
      m['dashboard.automationEditorFields.editorTriggerFields.event.1.audienceField'](),
      m['dashboard.automationEditorFields.editorTriggerFields.event.1.audienceField2'](),
    ),
    {
      id: 'conditions',
      key: 'conditions',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.CONDITIONS,
      label: m['dashboard.automationEditorFields.editorTriggerFields.event.2.label'](),
      hint: m['dashboard.automationEditorFields.editorTriggerFields.event.2.hint'](),
      scope: DASHBOARD_EDITOR_TRIGGER_CONDITIONS,
    },
  ],
  [DASHBOARD_AUTOMATION_TRIGGER_KINDS.SCHEDULE]: [
    audienceField(
      m['dashboard.automationEditorFields.editorTriggerFields.schedule.0.audienceField'](),
    ),
    {
      id: 'every',
      key: 'every',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SELECT,
      label: m['dashboard.automationEditorFields.editorTriggerFields.schedule.1.label'](),
      placeholder:
        m['dashboard.automationEditorFields.editorTriggerFields.schedule.1.placeholder'](),
      options: DASHBOARD_EDITOR_INTERVAL_OPTIONS(),
    },
    timeField(m['dashboard.automationEditorFields.editorTriggerFields.schedule.2.timeField']()),
    {
      id: 'days',
      key: 'days',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.WEEKDAYS,
      label: m['dashboard.automationEditorFields.editorTriggerFields.schedule.3.label'](),
      shown: (values) => values.every === DASHBOARD_SCHEDULE_INTERVALS.WEEK,
    },
    {
      id: 'dayOfMonth',
      key: 'dayOfMonth',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.NUMBER,
      label: m['dashboard.automationEditorFields.editorTriggerFields.schedule.4.label'](),
      hint: m['dashboard.automationEditorFields.editorTriggerFields.schedule.4.hint'](),
      min: 1,
      max: DASHBOARD_AUTOMATION_MONTH_DAY_MAX,
      shown: (values) => values.every === DASHBOARD_SCHEDULE_INTERVALS.MONTH,
    },
  ],
  [DASHBOARD_AUTOMATION_TRIGGER_KINDS.DATE]: [
    audienceField(m['dashboard.automationEditorFields.editorTriggerFields.date.0.audienceField']()),
    {
      id: 'property',
      key: 'property',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.KEY,
      label: m['dashboard.automationEditorFields.editorTriggerFields.date.1.label'](),
      hint: m['dashboard.automationEditorFields.editorTriggerFields.date.1.hint'](),
      placeholder: 'trial_ends_at',
    },
    {
      id: 'offsetDays',
      key: 'offsetDays',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.NUMBER,
      label: m['dashboard.automationEditorFields.editorTriggerFields.date.2.label'](),
      hint: m['dashboard.automationEditorFields.editorTriggerFields.date.2.hint'](),
      min: -DASHBOARD_AUTOMATION_DAYS_MAX,
      max: DASHBOARD_AUTOMATION_DAYS_MAX,
    },
    timeField(m['dashboard.automationEditorFields.editorTriggerFields.date.3.timeField']()),
    {
      id: 'yearly',
      key: 'yearly',
      kind: DASHBOARD_EDITOR_FIELD_KINDS.SWITCH,
      label: m['dashboard.automationEditorFields.editorTriggerFields.date.4.label'](),
      hint: m['dashboard.automationEditorFields.editorTriggerFields.date.4.hint'](),
    },
  ],
  [DASHBOARD_AUTOMATION_TRIGGER_KINDS.MANUAL]: [
    noteField(m['dashboard.automationEditorFields.editorTriggerFields.manual.0.noteField']()),
  ],
})

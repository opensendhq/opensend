import {
  DASHBOARD_AUTOMATION_AMOUNT_MAX,
  DASHBOARD_AUTOMATION_BRANCHES_MAX,
  DASHBOARD_AUTOMATION_CONDITIONS_MAX,
  DASHBOARD_AUTOMATION_DAYS_MAX,
  DASHBOARD_AUTOMATION_EXITS_MAX,
  DASHBOARD_AUTOMATION_MONTH_DAY_MAX,
  DASHBOARD_AUTOMATION_PAUSE_REASONS,
  DASHBOARD_AUTOMATION_PERCENT_MAX,
  DASHBOARD_AUTOMATION_REENTRIES,
  DASHBOARD_AUTOMATION_STATUSES,
  DASHBOARD_AUTOMATION_STEPS_MAX,
  DASHBOARD_AUTOMATION_STEP_ID,
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_AUTOMATION_TRIGGER_KINDS,
  DASHBOARD_CLOCK_TIME,
  DASHBOARD_CONDITION_EMAIL_STATUSES,
  DASHBOARD_CONDITION_KINDS,
  DASHBOARD_CONDITION_MATCHES,
  DASHBOARD_CONDITION_OPERATORS,
  DASHBOARD_CONTACT_PROPERTIES_MAX,
  DASHBOARD_DAYS_PER_WEEK,
  DASHBOARD_DURATION_UNITS,
  DASHBOARD_EVENT_DATA_LARGE,
  DASHBOARD_EVENT_DATA_MAX_BYTES,
  DASHBOARD_EVENT_FIELDS_MAX,
  DASHBOARD_EVENT_FIELD_TYPES,
  DASHBOARD_EVENT_NAME,
  DASHBOARD_PROBLEM_CODES,
  DASHBOARD_PROPERTIES_MANY,
  DASHBOARD_PROPERTY_KEY,
  DASHBOARD_PROPERTY_VALUE_MAX,
  DASHBOARD_RUN_REASONS,
  DASHBOARD_RUN_STATUSES,
  DASHBOARD_SCHEDULE_INTERVALS,
  DASHBOARD_STEP_IDS_REPEAT,
  DASHBOARD_STEP_OUTCOMES,
  DASHBOARD_TIMEZONE_UNKNOWN,
  DASHBOARD_WEEKDAYS,
} from '#api/constants/dashboard-automations'
import {
  DASHBOARD_BODY_MAX,
  DASHBOARD_NAME_MAX,
  DASHBOARD_TEXT_MAX,
} from '#api/constants/dashboard'
import { DASHBOARD_ONE_LINE, DASHBOARD_VARIABLE_MAX } from '#api/constants/dashboard-emails'
import { DASHBOARD_CONTACT_STATUSES, DASHBOARD_OBJECTS } from '#api/constants/dashboard-sets'
import { isTimezone } from '#api/lib/dashboard/automation-time'
import { dashboardId, dashboardTime } from '#api/lib/dashboard/schemas'
import { z } from 'zod'

export const stepIdSchema = z.string().regex(DASHBOARD_AUTOMATION_STEP_ID)

export const eventNameSchema = z.string().trim().regex(DASHBOARD_EVENT_NAME)

const clockSchema = z.string().regex(DASHBOARD_CLOCK_TIME)

const weekdaysSchema = z.array(z.nativeEnum({ ...DASHBOARD_WEEKDAYS })).max(DASHBOARD_DAYS_PER_WEEK)

const oneLine = z.string().trim().max(DASHBOARD_TEXT_MAX).regex(DASHBOARD_ONE_LINE)

export const eventDataSchema = z
  .record(z.string(), z.unknown())
  .refine(
    (data) => JSON.stringify(data).length <= DASHBOARD_EVENT_DATA_MAX_BYTES,
    DASHBOARD_EVENT_DATA_LARGE,
  )

export const contactPropertiesSchema = z
  .record(
    z.string().regex(DASHBOARD_PROPERTY_KEY),
    z.union([z.string().max(DASHBOARD_PROPERTY_VALUE_MAX), z.number(), z.boolean()]),
  )
  .refine(
    (properties) => Object.keys(properties).length <= DASHBOARD_CONTACT_PROPERTIES_MAX,
    DASHBOARD_PROPERTIES_MANY,
  )

export const contactPropertyChangesSchema = z.record(
  z.string().regex(DASHBOARD_PROPERTY_KEY),
  z.union([z.string().max(DASHBOARD_PROPERTY_VALUE_MAX), z.number(), z.boolean(), z.null()]),
)

const conditionFields = {
  kind: z
    .nativeEnum({ ...DASHBOARD_CONDITION_KINDS })
    .describe(
      'What is tested: `data` (a value in what started the run), `waited` (a value in an event a wait step received), `contact` (a field or a property of the contact), `email` (what happened to an email this run sent), `event` (whether the person sent an event), `audience` (whether they are in an audience), `subscribed` (whether the contact is subscribed) or `group` (several tests as one).',
    ),
  field: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_NAME_MAX)
    .optional()
    .describe(
      'For `data`, `waited` and `contact`: the name of the value, such as `plan` or `order.total`. A contact has `email`, `first_name`, `last_name`, `status` and its properties.',
    ),
  operator: z
    .nativeEnum({ ...DASHBOARD_CONDITION_OPERATORS })
    .optional()
    .describe(
      'For `data`, `waited` and `contact`: how the value is compared. `exists` and `is_empty` take no `value`.',
    ),
  value: z
    .union([z.string().max(DASHBOARD_TEXT_MAX), z.number(), z.boolean()])
    .optional()
    .describe(
      'What the value is compared with. Text can hold `{{name}}` slots, filled from what started the run.',
    ),
  step: stepIdSchema.optional().describe('For `email`: the id of the step that sent it.'),
  status: z
    .nativeEnum({ ...DASHBOARD_CONDITION_EMAIL_STATUSES })
    .optional()
    .describe(
      'For `email`: what has to have happened to it: `delivered`, `opened`, `clicked`, `bounced` or `complained`.',
    ),
  event: eventNameSchema
    .optional()
    .describe('For `event` and `waited`: the name of the event.'),
  withinDays: z
    .number()
    .int()
    .min(1)
    .max(DASHBOARD_AUTOMATION_DAYS_MAX)
    .optional()
    .describe('For `event`: how many days back to look. Without it, since the run started.'),
  audienceId: dashboardId.optional().describe('For `audience`: the id of the audience.'),
  not: z.boolean().optional().describe('`true` turns the test around.'),
}

export const conditionLeafSchema = z.object(conditionFields)

export const conditionSchema = z.object({
  ...conditionFields,
  match: z
    .nativeEnum({ ...DASHBOARD_CONDITION_MATCHES })
    .optional()
    .describe('For `group`: `all` when every test inside has to hold, `any` when one is enough.'),
  conditions: z
    .array(conditionLeafSchema)
    .max(DASHBOARD_AUTOMATION_CONDITIONS_MAX)
    .optional()
    .describe('For `group`: the tests inside it.'),
})

const conditionsSchema = z.array(conditionSchema).max(DASHBOARD_AUTOMATION_CONDITIONS_MAX)

const matchSchema = z.nativeEnum({ ...DASHBOARD_CONDITION_MATCHES })

export const triggerSchema = z.object({
  kind: z
    .nativeEnum({ ...DASHBOARD_AUTOMATION_TRIGGER_KINDS })
    .describe(
      'What starts a run: `event` (an event you send, or a built-in one), `schedule` (a time that repeats, for everyone in an audience), `date` (a date on each contact) or `manual` (only when you enrol someone).',
    ),
  event: eventNameSchema
    .optional()
    .describe(
      'For `event`: the name of the event, such as `order.paid`. The built-in names are `contact.created`, `contact.updated`, `contact.subscribed`, `contact.unsubscribed`, `email.delivered`, `email.opened`, `email.clicked`, `email.bounced`, `email.complained` and `email.received`.',
    ),
  audienceId: dashboardId
    .optional()
    .describe(
      'The audience the automation is for. Needed for `schedule` and `date`. For `event` it limits the automation to contacts of that audience.',
    ),
  match: matchSchema
    .optional()
    .describe('`all` when every condition has to hold, `any` when one is enough. Without it, all.'),
  conditions: conditionsSchema
    .optional()
    .describe('For `event`: tests the event and the person have to pass to start a run.'),
  every: z
    .nativeEnum({ ...DASHBOARD_SCHEDULE_INTERVALS })
    .optional()
    .describe('For `schedule`: how often it repeats: `day`, `week` or `month`.'),
  time: clockSchema
    .optional()
    .describe(
      'For `schedule` and `date`: the time of day it starts, as `HH:MM` in the time zone of the automation.',
    ),
  days: weekdaysSchema
    .optional()
    .describe('For a weekly `schedule`: the days it runs on, such as `["mon", "thu"]`.'),
  dayOfMonth: z
    .number()
    .int()
    .min(1)
    .max(DASHBOARD_AUTOMATION_MONTH_DAY_MAX)
    .optional()
    .describe('For a monthly `schedule`: the day of the month, from 1 to 28.'),
  property: z
    .string()
    .regex(DASHBOARD_PROPERTY_KEY)
    .optional()
    .describe('For `date`: the contact property that holds the date, such as `trial_ends_at`.'),
  offsetDays: z
    .number()
    .int()
    .min(-DASHBOARD_AUTOMATION_DAYS_MAX)
    .max(DASHBOARD_AUTOMATION_DAYS_MAX)
    .optional()
    .describe(
      'For `date`: how many days after the date to start. A negative number starts before it.',
    ),
  yearly: z
    .boolean()
    .optional()
    .describe('For `date`: `true` to start every year on that day, as for a birthday.'),
})

export const branchSchema = z.object({
  name: z
    .string()
    .trim()
    .max(DASHBOARD_NAME_MAX)
    .describe('What the path is called. It shows on the canvas and in the run.'),
  match: matchSchema
    .optional()
    .describe('`all` when every condition has to hold, `any` when one is enough. Without it, all.'),
  conditions: conditionsSchema
    .optional()
    .describe('The tests a run has to pass to take this path, as on a `condition` step.'),
  to: stepIdSchema
    .nullable()
    .optional()
    .describe('The id of the step that follows when this path is taken. `null` ends the run.'),
})

export const stepSchema = z.object({
  id: stepIdSchema.describe(
    'An id for the step, unique in the flow: letters, digits and underscores, starting with a letter.',
  ),
  kind: z
    .nativeEnum({ ...DASHBOARD_AUTOMATION_STEP_KINDS })
    .describe(
      'What the step does: `send_email`, `delay`, `wait_until`, `wait_for_event`, `condition`, `branch`, `split`, `update_contact`, `delete_contact`, `add_to_audience`, `remove_from_audience`, `webhook`, `send_event` or `exit`.',
    ),
  name: z
    .string()
    .trim()
    .max(DASHBOARD_NAME_MAX)
    .optional()
    .describe('A name of your own for the step.'),
  next: stepIdSchema
    .nullable()
    .optional()
    .describe(
      'The id of the step that follows, or `null` to end the run here. Without it the step after this one in the list follows.',
    ),
  yes: stepIdSchema
    .nullable()
    .optional()
    .describe(
      'For `condition`, `split` and `wait_for_event`: the step that follows when the condition holds, the person lands in the first share, or the event arrives. `null` ends the run.',
    ),
  no: stepIdSchema
    .nullable()
    .optional()
    .describe(
      'For `condition`, `split` and `wait_for_event`: the step that follows otherwise. For `branch`: the step that follows when no path holds. `null` ends the run.',
    ),
  from: oneLine
    .optional()
    .describe(
      'For `send_email`: the sender, on a verified domain, such as `Acme <hello@mail.example.com>`. With a template that has a sender it can be left out.',
    ),
  to: oneLine
    .optional()
    .describe(
      'For `send_email`: another recipient than the person of the run, such as a team address.',
    ),
  replyTo: oneLine
    .optional()
    .describe(
      'For `send_email`: the address replies go to. Without it, the one of the template when it has one, then the default of the workspace.',
    ),
  subject: oneLine
    .optional()
    .describe('For `send_email`: the subject line. `{{name}}` slots are filled in.'),
  html: z
    .string()
    .max(DASHBOARD_BODY_MAX)
    .optional()
    .describe('For `send_email`: the message as HTML. `{{name}}` slots are filled in.'),
  text: z
    .string()
    .max(DASHBOARD_BODY_MAX)
    .optional()
    .describe(
      'For `send_email`: the message as plain text. With a template it replaces the plain text of the template.',
    ),
  template: z
    .string()
    .trim()
    .max(DASHBOARD_TEXT_MAX)
    .optional()
    .describe(
      'For `send_email`: the id or the alias of a published template, in place of `subject`, `html` and `text`.',
    ),
  variables: z
    .record(z.string(), z.string().max(DASHBOARD_VARIABLE_MAX))
    .optional()
    .describe(
      'For `send_email`: values for `{{name}}` slots, by name. A value can hold slots of its own. A slot with no value takes the default of the template.',
    ),
  amount: z
    .number()
    .int()
    .min(1)
    .max(DASHBOARD_AUTOMATION_AMOUNT_MAX)
    .optional()
    .describe(
      'For `delay`: how long to wait. For `wait_for_event`: how long to wait for the event before the `no` path is taken. For `wait_until` with a `date`: how long before or after the date to go on.',
    ),
  unit: z
    .nativeEnum({ ...DASHBOARD_DURATION_UNITS })
    .optional()
    .describe('The unit of `amount`: `minutes`, `hours`, `days` or `weeks`.'),
  time: clockSchema
    .optional()
    .describe(
      'For `wait_until`: the time of day to go on at, as `HH:MM` in the time zone of the automation. With a `date` that has no time, the time on that day.',
    ),
  date: oneLine
    .optional()
    .describe(
      'For `wait_until`: a date to wait for, in place of a time of day. An ISO 8601 date or time such as `2026-12-24` or `2026-12-24T18:00:00Z`, a Unix time, or a slot that holds one, such as `{{starts_at}}`. A date that has passed lets the run go on at once.',
    ),
  before: z
    .boolean()
    .optional()
    .describe(
      'For `wait_until` with a `date` and an `amount`: `true` to go on that long before the date, such as a day before. Without it, that long after.',
    ),
  days: weekdaysSchema
    .optional()
    .describe(
      'For `wait_until`: the days of the week it may go on, such as `["mon", "tue"]`. Without it, any day.',
    ),
  event: eventNameSchema
    .optional()
    .describe(
      'For `wait_for_event`: the name of the event to wait for. For `send_event`: the name of the event to send, one of your own.',
    ),
  match: matchSchema
    .optional()
    .describe('`all` when every condition has to hold, `any` when one is enough. Without it, all.'),
  conditions: conditionsSchema
    .optional()
    .describe(
      'For `condition`: the tests. For `wait_for_event`: tests the event has to pass, where `data` reads the event that arrives.',
    ),
  branches: z
    .array(branchSchema)
    .max(DASHBOARD_AUTOMATION_BRANCHES_MAX)
    .optional()
    .describe(
      'For `branch`: two to eight paths, tested in order. A run takes the first one whose conditions hold, and the `no` path when none does.',
    ),
  percent: z
    .number()
    .int()
    .min(1)
    .max(DASHBOARD_AUTOMATION_PERCENT_MAX)
    .optional()
    .describe('For `split`: the share of people, in percent, who take the `yes` path.'),
  firstName: z
    .string()
    .trim()
    .max(DASHBOARD_NAME_MAX)
    .optional()
    .describe('For `update_contact`: a new first name.'),
  lastName: z
    .string()
    .trim()
    .max(DASHBOARD_NAME_MAX)
    .optional()
    .describe('For `update_contact`: a new last name.'),
  properties: contactPropertyChangesSchema
    .optional()
    .describe(
      'For `update_contact`: properties to set, by name. `null` removes one. Text can hold `{{name}}` slots.',
    ),
  subscription: z
    .nativeEnum({ ...DASHBOARD_CONTACT_STATUSES })
    .optional()
    .describe('For `update_contact`: `subscribed` or `unsubscribed`.'),
  audienceId: dashboardId
    .optional()
    .describe('For `add_to_audience` and `remove_from_audience`: the id of the audience.'),
  webhookId: dashboardId
    .optional()
    .describe('For `webhook`: the id of the webhook that gets an `automation.step` event.'),
  data: contactPropertiesSchema
    .optional()
    .describe(
      'For `send_event`: values that go with the event, by name. Text can hold `{{name}}` slots.',
    ),
})

export const stepsSchema = z
  .array(stepSchema)
  .max(DASHBOARD_AUTOMATION_STEPS_MAX)
  .refine(
    (steps) => new Set(steps.map((step) => step.id)).size === steps.length,
    DASHBOARD_STEP_IDS_REPEAT,
  )

export const windowSchema = z.object({
  days: weekdaysSchema.min(1).describe('The days emails may go out on, such as `["mon", "fri"]`.'),
  from: clockSchema.describe('When the sending hours open, as `HH:MM`.'),
  to: clockSchema.describe('When they close, as `HH:MM`.'),
})

const settingsFields = {
  timezone: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_NAME_MAX)
    .refine(isTimezone, DASHBOARD_TIMEZONE_UNKNOWN)
    .describe('The time zone its times are read in, such as `Europe/London`.'),
  reentry: z
    .nativeEnum({ ...DASHBOARD_AUTOMATION_REENTRIES })
    .describe(
      'Whether a person can go through it again: `once` (never), `after_exit` (when they are not in it any more) or `always` (every time, even while they are in it).',
    ),
  reentryAfterDays: z
    .number()
    .int()
    .min(0)
    .max(DASHBOARD_AUTOMATION_DAYS_MAX)
    .describe('With `after_exit`: how many days have to pass after a run ends. 0 for none.'),
  window: windowSchema
    .nullable()
    .describe(
      'The sending hours. An email that is due outside them waits until they open. `null` sends at any time.',
    ),
  exitOn: z
    .array(eventNameSchema)
    .max(DASHBOARD_AUTOMATION_EXITS_MAX)
    .describe('Events that take a person out of the automation when they arrive.'),
  respectUnsubscribes: z
    .boolean()
    .describe(
      '`true` for marketing: an unsubscribed contact does not enter, a run ends when its contact unsubscribes, and emails to contacts carry the unsubscribe link. `false` for mail that always has to arrive, such as receipts.',
    ),
}

export const settingsSchema = z.object(settingsFields)

export const settingsInputSchema = settingsSchema.partial()

export const automationProblemView = z.object({
  code: z
    .nativeEnum({ ...DASHBOARD_PROBLEM_CODES })
    .describe(
      'What kind of problem it is: `missing`, `invalid`, `unknown_step`, `unreachable`, `loop` or `empty`.',
    ),
  step: z.string().nullable().describe('The id of the step it is about, or `null` for the trigger and the settings.'),
  field: z.string().describe('The field it is about, such as `subject` or `trigger.event`.'),
  message: z.string().describe('The problem in words.'),
  blocking: z
    .boolean()
    .describe('`true` when it has to be fixed before the automation can be published.'),
})

const count = z.number().int().nonnegative()

export const automationCountsView = z.object({
  entered: count.describe('How many runs have started.'),
  active: count.describe('How many runs are going on now.'),
  completed: count.describe('How many runs reached the end of their path.'),
  exited: count.describe('How many runs left early.'),
  failed: count.describe('How many runs ended on a step that failed.'),
  canceled: count.describe('How many runs were cancelled.'),
  sent: count.describe('How many emails its runs sent.'),
  lastRunAt: dashboardTime.nullable().describe('When a run last started, or `null`.'),
})

export const stepCountsView = z.object({
  id: z.string().describe('The id of the step.'),
  entered: count.describe('How many runs got to this step.'),
  here: count.describe('How many runs are waiting at this step now.'),
  done: count.describe('How many runs went past it.'),
  failed: count.describe('How many runs failed on it.'),
  skipped: count.describe('How many runs skipped it.'),
  sent: count.describe('How many emails it sent.'),
  delivered: count.describe('How many of those were delivered.'),
  opened: count.describe('How many were opened.'),
  clicked: count.describe('How many had a link clicked.'),
  bounced: count.describe('How many bounced.'),
  complained: count.describe('How many were marked as spam.'),
  yes: count.describe('How many runs took its `yes` path.'),
  no: count.describe('How many runs took its `no` path.'),
})

export const automationSummaryView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.AUTOMATION),
  id: z.string().describe('The id of the automation.'),
  name: z.string().describe('The name of the automation.'),
  description: z.string().describe('A sentence about what it is for. Empty when none was given.'),
  status: z
    .nativeEnum({ ...DASHBOARD_AUTOMATION_STATUSES })
    .describe(
      '`draft` until it is published, `active` while people can enter, `paused` when it is held.',
    ),
  pausedReason: z
    .nativeEnum({ ...DASHBOARD_AUTOMATION_PAUSE_REASONS })
    .nullable()
    .describe(
      'Why it is paused: `manual` when a person paused it, what stopped working (`sender`, `template`, `audience` or `webhook`), or `limit` when the plan has no emails left this month. `null` while it is not paused.',
    ),
  pausedDetail: z.string().describe('More about why it is paused. Empty when a person paused it.'),
  trigger: triggerSchema.describe('What starts a run, in the copy you edit.'),
  settings: settingsSchema.describe('The rules of the automation, in the copy you edit.'),
  stepCount: count.describe('How many steps the copy you edit has.'),
  version: count.describe('The number of the published version. 0 when it was never published.'),
  publishedAt: dashboardTime.nullable().describe('When it was last published, or `null`.'),
  changed: z
    .boolean()
    .describe('`true` when the copy you edit differs from the published one.'),
  stats: automationCountsView.describe('What its runs have done so far.'),
  createdAt: dashboardTime.describe('When the automation was made.'),
  updatedAt: dashboardTime.describe('When it was last changed.'),
})

export const automationView = automationSummaryView.extend({
  steps: z.array(stepSchema).describe('The steps of the copy you edit. The first one is where a run starts.'),
  problems: z
    .array(automationProblemView)
    .describe('What is missing or wrong in the copy you edit.'),
  stepStats: z.array(stepCountsView).describe('What happened at each step, by step id.'),
})

export const runStepView = z.object({
  id: z.string().describe('The id of the step.'),
  kind: z.nativeEnum({ ...DASHBOARD_AUTOMATION_STEP_KINDS }).describe('What the step does.'),
  name: z.string().describe('The name of the step.'),
  outcome: z
    .nativeEnum({ ...DASHBOARD_STEP_OUTCOMES })
    .describe(
      'What happened: `sent`, `done`, `waiting`, `waited`, `yes`, `no`, `skipped` or `failed`.',
    ),
  detail: z.string().describe('More about it, such as why it failed. Often empty.'),
  emailId: z.string().nullable().describe('The id of the email it sent, or `null`.'),
  at: dashboardTime.describe('When it happened.'),
})

export const runSummaryView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.AUTOMATION_RUN),
  id: z.string().describe('The id of the run.'),
  automationId: z.string().describe('The id of the automation.'),
  version: count.describe('The version of the automation the run follows.'),
  email: z.string().describe('The address of the person.'),
  contactId: z.string().nullable().describe('The id of their contact, or `null` for a bare address.'),
  status: z
    .nativeEnum({ ...DASHBOARD_RUN_STATUSES })
    .describe(
      'Where the run stands: `running`, `waiting`, `completed`, `exited`, `failed` or `canceled`.',
    ),
  stepId: z.string().nullable().describe('The id of the step it is at, or `null` once it has ended.'),
  source: z
    .string()
    .describe('What started it: the name of the event, or `schedule`, `date`, `manual` or `test`.'),
  test: z.boolean().describe('`true` for a test run.'),
  reason: z
    .nativeEnum({ ...DASHBOARD_RUN_REASONS })
    .nullable()
    .describe('Why it ended before the end of its path, or `null`.'),
  detail: z.string().describe('More about how it ended. Empty while it is going on.'),
  wakeAt: dashboardTime.nullable().describe('When a waiting run goes on, or `null`.'),
  startedAt: dashboardTime.describe('When the run started.'),
  finishedAt: dashboardTime.nullable().describe('When it ended, or `null`.'),
})

export const runView = runSummaryView.extend({
  data: z.record(z.string(), z.unknown()).describe('The data of what started it.'),
  steps: z.array(runStepView).describe('What each step did, oldest first.'),
})

export const eventSchemaSchema = z
  .record(z.string().regex(DASHBOARD_PROPERTY_KEY), z.nativeEnum({ ...DASHBOARD_EVENT_FIELD_TYPES }))
  .refine(
    (fields) => Object.keys(fields).length <= DASHBOARD_EVENT_FIELDS_MAX,
    DASHBOARD_PROPERTIES_MANY,
  )

export const eventView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.EVENT),
  id: z.string().describe('The id of the event.'),
  name: z.string().describe('The name of the event, such as `order.paid`.'),
  schema: eventSchemaSchema
    .nullable()
    .describe(
      'The type of each value its data has to carry: `string`, `number`, `boolean` or `date`. `null` takes any data.',
    ),
  received: count.describe('How many times it has been sent.'),
  lastReceivedAt: dashboardTime.nullable().describe('When it was last sent, or `null`.'),
  createdAt: dashboardTime.describe('When the event was first defined or sent.'),
})

export const eventReceiptView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.EVENT_RECEIPT),
  id: z.string().describe('The id of this one event that was sent.'),
  name: z.string().describe('The name of the event.'),
  email: z.string().describe('The address of the person it was about.'),
  contactId: z.string().nullable().describe('The id of their contact, or `null`.'),
  data: z.record(z.string(), z.unknown()).describe('The data that came with it.'),
  started: count.describe('How many runs it started.'),
  resumed: count.describe('How many waiting runs it let go on.'),
  exited: count.describe('How many runs it ended.'),
  createdAt: dashboardTime.describe('When it was received.'),
})

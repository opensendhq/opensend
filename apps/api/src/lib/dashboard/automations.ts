import {
  DASHBOARD_AUTOMATION_FLOW_MAX_BYTES,
  DASHBOARD_AUTOMATION_PAUSE_REASONS,
  DASHBOARD_AUTOMATION_SETTINGS,
  DASHBOARD_AUTOMATION_STATUSES,
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_AUTOMATION_TRIGGER,
  DASHBOARD_AUTOMATION_TRIGGER_KINDS,
  DASHBOARD_COPY_SUFFIX,
  DASHBOARD_PAUSE_MODES,
  DASHBOARD_PROBLEM_AUDIENCE,
  DASHBOARD_PROBLEM_CODES,
  DASHBOARD_PROBLEM_NO_BODY,
  DASHBOARD_PROBLEM_NO_STEPS,
  DASHBOARD_PROBLEM_NO_SUBJECT,
  DASHBOARD_PROBLEM_SENDER,
  DASHBOARD_PROBLEM_TEMPLATE,
  DASHBOARD_PROBLEM_WEBHOOK,
  DASHBOARD_RUN_INLINE_MAX,
  DASHBOARD_RUN_REASONS,
  DASHBOARD_RUN_SOURCES,
  DASHBOARD_RUN_STATUSES,
  DASHBOARD_TRIGGER_FIELD,
  dashboardStepProblem,
} from '#api/constants/dashboard-automations'
import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
  DASHBOARD_WEBHOOK_STATUSES,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_NAME_MAX, DASHBOARD_TEXT_MAX } from '#api/constants/dashboard'
import { DASHBOARD_SQL_FIND_MAX } from '#api/constants/dashboard-sql'
import {
  advanceRun,
  blankRun,
  endedFor,
  enterRun,
  nextSweepAt,
  releaseParked,
} from '#api/lib/dashboard/automation-engine'
import {
  definitionText,
  flowIdOf,
  flowProblems,
  normalizedSteps,
  waitsOf,
} from '#api/lib/dashboard/automation-flow'
import {
  automationSummaryView,
  automationView,
  eventDataSchema,
  runView,
  settingsInputSchema,
  stepsSchema,
  triggerSchema,
} from '#api/lib/dashboard/automation-schemas'
import {
  automationSession,
  blankState,
  flushCounts,
  senderDomainOf,
} from '#api/lib/dashboard/automation-session'
import {
  automationRowOf,
  automationSummaryOf,
  automationViewOf,
  runViewOf,
  stateRowOf,
  stepsOf,
} from '#api/lib/dashboard/automation-views'
import { contactByEmail } from '#api/lib/dashboard/contact-rows'
import { publishedTemplateOf } from '#api/lib/dashboard/email-draft'
import { stepEmailSource } from '#api/lib/dashboard/automation-send'
import { templateBodyOf } from '#api/lib/dashboard/template-body'
import { refused, refusedBecause } from '#api/lib/dashboard/errors'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { pageOf, removedOf } from '#api/lib/dashboard/page'
import {
  byId,
  dashboardId,
  dashboardName,
  listOf,
  pageInput,
  removedView,
} from '#api/lib/dashboard/schemas'
import type {
  DashboardAutomationDefinition,
  DashboardAutomationProblem,
  DashboardAutomationRow,
  DashboardAutomationStep,
} from '#api/types/interfaces/dashboard-automations'
import type { DashboardContactRow, DashboardContext } from '#api/types/interfaces/dashboard'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'

const description = z.string().trim().max(DASHBOARD_TEXT_MAX)

export const automationListInput = pageInput.extend({
  status: z
    .nativeEnum({ ...DASHBOARD_AUTOMATION_STATUSES })
    .optional()
    .describe('Only automations in this state: `draft`, `active` or `paused`.'),
})

export const automationCreateInput = z.object({
  name: dashboardName.describe('A name for the automation.'),
  description: description.optional().describe('A sentence about what it is for.'),
  trigger: triggerSchema
    .optional()
    .describe('What starts a run. Without it the automation waits for an event you name later.'),
  steps: stepsSchema
    .optional()
    .describe('The steps of the flow. The first one is where a run starts.'),
  settings: settingsInputSchema
    .optional()
    .describe('The rules of the automation. What you leave out keeps its default.'),
})

export const automationUpdateInput = byId.extend({
  name: dashboardName.optional().describe('A new name.'),
  description: description.optional().describe('A new sentence about what it is for.'),
  trigger: triggerSchema.optional().describe('What starts a run, as it should be saved.'),
  steps: stepsSchema
    .optional()
    .describe('Every step of the flow, as it should be saved. The first one is where a run starts.'),
  settings: settingsInputSchema
    .optional()
    .describe('The rules to change. What you leave out stays as it is.'),
})

export const automationPauseInput = byId.extend({
  runs: z
    .nativeEnum({ ...DASHBOARD_PAUSE_MODES })
    .default(DASHBOARD_PAUSE_MODES.HOLD)
    .describe(
      'What happens to the people already in it: `hold` keeps them where they are until you resume, `finish` lets them go on to the end, `cancel` ends their runs. Without it they are held.',
    ),
})

export const automationDuplicateInput = byId.extend({
  name: dashboardName.optional().describe('A name for the copy. Without it the name gets "(copy)" added.'),
})

export const automationEnrollInput = byId.extend({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email()
    .max(DASHBOARD_NAME_MAX)
    .optional()
    .describe('The address of the person. Give this or `contactId`.'),
  contactId: dashboardId.optional().describe('The id of a contact. Give this or `email`.'),
  data: eventDataSchema
    .optional()
    .describe('Data for the run, as an event would carry. Its values fill `{{name}}` slots.'),
})

export const automationTestInput = byId.extend({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email()
    .max(DASHBOARD_NAME_MAX)
    .describe('Where the emails of the test go.'),
  data: eventDataSchema
    .optional()
    .describe('Data to run it with, as an event would carry.'),
})

const sized = (steps: DashboardAutomationStep[]): DashboardAutomationStep[] => {
  if (JSON.stringify(steps).length > DASHBOARD_AUTOMATION_FLOW_MAX_BYTES) {
    throw refused(DASHBOARD_REFUSALS.AUTOMATION_LARGE)
  }
  return steps
}

const flowSaved = (
  context: DashboardContext,
  automationId: string,
  version: number,
  steps: DashboardAutomationStep[],
  now: number,
) =>
  context.store.put(DASHBOARD_COLLECTIONS.AUTOMATION_FLOWS, {
    id: flowIdOf(automationId, version),
    workspaceId: context.actor.workspaceId,
    createdAt: now,
    updatedAt: now,
    automationId,
    version,
    steps,
  })

const draftRow = (
  context: DashboardContext,
  name: string,
  about: string,
  definition: DashboardAutomationDefinition,
  now: number,
): DashboardAutomationRow => ({
  id: context.ports.id(DASHBOARD_ID_PREFIXES.AUTOMATION),
  workspaceId: context.actor.workspaceId,
  createdAt: now,
  updatedAt: now,
  name,
  description: about,
  status: DASHBOARD_AUTOMATION_STATUSES.DRAFT,
  pauseMode: null,
  pausedReason: null,
  pausedDetail: '',
  cancelBefore: null,
  trigger: definition.trigger,
  settings: definition.settings,
  stepCount: definition.steps.length,
  version: 0,
  publishedAt: null,
  changed: false,
  live: null,
})

const draftSaved = async (
  context: DashboardContext,
  name: string,
  about: string,
  definition: DashboardAutomationDefinition,
) => {
  const now = context.ports.now()
  const row = await context.store.put(
    DASHBOARD_COLLECTIONS.AUTOMATIONS,
    draftRow(context, name, about, definition, now),
  )
  await flowSaved(context, row.id, 0, definition.steps, now)
  const state = await context.store.put(
    DASHBOARD_COLLECTIONS.AUTOMATION_STATES,
    blankState(row.workspaceId, row.id, now),
  )
  return automationViewOf(row, definition.steps, state)
}

export const listAutomations = async (
  context: DashboardContext,
  input: z.output<typeof automationListInput>,
) => {
  const page = await pageOf(
    context,
    DASHBOARD_COLLECTIONS.AUTOMATIONS,
    input,
    { status: input.status },
    (row) => row,
  )
  const states = await context.store.list(DASHBOARD_COLLECTIONS.AUTOMATION_STATES, {
    workspaceId: context.actor.workspaceId,
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  const byAutomation = new Map(states.rows.map((state) => [state.id, state]))
  return {
    ...page,
    data: page.data.map((row) => automationSummaryOf(row, byAutomation.get(row.id) ?? null)),
  }
}

export const getAutomation = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await automationRowOf(context, input.id)
  return automationViewOf(
    row,
    await stepsOf(context, row.id, 0),
    await stateRowOf(context, row.id),
  )
}

export const createAutomation = (
  context: DashboardContext,
  input: z.output<typeof automationCreateInput>,
) =>
  draftSaved(context, input.name, input.description ?? '', {
    trigger: input.trigger ?? DASHBOARD_AUTOMATION_TRIGGER,
    settings: { ...DASHBOARD_AUTOMATION_SETTINGS, ...input.settings },
    steps: sized(normalizedSteps(input.steps ?? [])),
  })

export const updateAutomation = async (
  context: DashboardContext,
  input: z.output<typeof automationUpdateInput>,
) => {
  const row = await automationRowOf(context, input.id)
  const now = context.ports.now()
  const steps = input.steps
    ? sized(normalizedSteps(input.steps))
    : await stepsOf(context, row.id, 0)
  const trigger = input.trigger ?? row.trigger
  const settings = { ...row.settings, ...input.settings }
  const live = row.live
  const changed =
    live !== null &&
    definitionText({ trigger, settings, steps }) !==
      definitionText({
        trigger: live.trigger,
        settings: live.settings,
        steps: await stepsOf(context, row.id, row.version),
      })
  const saved = await context.store.put(DASHBOARD_COLLECTIONS.AUTOMATIONS, {
    ...row,
    updatedAt: now,
    name: input.name ?? row.name,
    description: input.description ?? row.description,
    trigger,
    settings,
    stepCount: steps.length,
    changed,
  })
  if (input.steps) await flowSaved(context, row.id, 0, steps, now)
  return automationViewOf(saved, steps, await stateRowOf(context, row.id))
}

const deepProblem = (step: string | null, field: string, message: string): DashboardAutomationProblem => ({
  code: DASHBOARD_PROBLEM_CODES.INVALID,
  step,
  field,
  message,
  blocking: true,
})

const audienceIdsOf = (definition: DashboardAutomationDefinition): [string | null, string][] => [
  ...(definition.trigger.audienceId
    ? [[null, definition.trigger.audienceId] as [string | null, string]]
    : []),
  ...definition.steps.flatMap((step) =>
    step.audienceId ? [[step.id, step.audienceId] as [string | null, string]] : [],
  ),
]

const deepProblems = async (
  context: DashboardContext,
  definition: DashboardAutomationDefinition,
): Promise<DashboardAutomationProblem[]> => {
  const { store } = context
  const { workspaceId } = context.actor
  const session = automationSession(store, context.ports)
  const found: DashboardAutomationProblem[] = []
  for (const step of definition.steps) {
    if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL) {
      const template = step.template
        ? await publishedTemplateOf(store, workspaceId, step.template)
        : null
      const sender =
        step.from || (template ? templateBodyOf(template.published ?? template).from : '')
      if (!(await senderDomainOf(session, workspaceId, sender))) {
        found.push(deepProblem(step.id, 'from', DASHBOARD_PROBLEM_SENDER))
      }
      if (step.template && !template) {
        found.push(deepProblem(step.id, 'template', DASHBOARD_PROBLEM_TEMPLATE))
      }
      const source = stepEmailSource(
        step,
        template ? templateBodyOf(template.published ?? template) : null,
        template?.id ?? null,
      )
      if (template && !source.subject) {
        found.push(deepProblem(step.id, 'subject', DASHBOARD_PROBLEM_NO_SUBJECT))
      }
      if (template && !source.html && !source.text) {
        found.push(deepProblem(step.id, 'template', DASHBOARD_PROBLEM_NO_BODY))
      }
    }
    if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.WEBHOOK) {
      const hook = await store.get(DASHBOARD_COLLECTIONS.WEBHOOKS, workspaceId, step.webhookId ?? '')
      if (hook?.status !== DASHBOARD_WEBHOOK_STATUSES.ENABLED) {
        found.push(deepProblem(step.id, 'webhookId', DASHBOARD_PROBLEM_WEBHOOK))
      }
    }
  }
  for (const [step, audienceId] of audienceIdsOf(definition)) {
    if (!(await store.get(DASHBOARD_COLLECTIONS.AUDIENCES, workspaceId, audienceId))) {
      found.push(
        deepProblem(step, step ? 'audienceId' : DASHBOARD_TRIGGER_FIELD, DASHBOARD_PROBLEM_AUDIENCE),
      )
    }
  }
  return found
}

const ready = async (
  context: DashboardContext,
  definition: DashboardAutomationDefinition,
): Promise<void> => {
  const blocking = flowProblems(definition).filter((problem) => problem.blocking)
  const [first] = blocking.length > 0 ? blocking : await deepProblems(context, definition)
  if (!first) return
  throw refusedBecause(
    DASHBOARD_REFUSALS.AUTOMATION_INCOMPLETE,
    first.step ? dashboardStepProblem(first.step, first.message) : first.message,
  )
}

export const publishAutomation = async (
  context: DashboardContext,
  input: z.output<typeof byId>,
) => {
  const row = await automationRowOf(context, input.id)
  const steps = await stepsOf(context, row.id, 0)
  await ready(context, { trigger: row.trigger, settings: row.settings, steps })
  const now = context.ports.now()
  const version = row.version + 1
  await flowSaved(context, row.id, version, steps, now)
  const saved = await context.store.put(DASHBOARD_COLLECTIONS.AUTOMATIONS, {
    ...row,
    updatedAt: now,
    status:
      row.status === DASHBOARD_AUTOMATION_STATUSES.DRAFT
        ? DASHBOARD_AUTOMATION_STATUSES.ACTIVE
        : row.status,
    version,
    publishedAt: now,
    changed: false,
    live: { trigger: row.trigger, settings: row.settings, waits: waitsOf(steps) },
  })
  await context.store.adjust(
    DASHBOARD_COLLECTIONS.AUTOMATION_STATES,
    row.workspaceId,
    row.id,
    { at: now, set: { dueAt: nextSweepAt(saved, now), sweepCursor: null } },
    blankState(row.workspaceId, row.id, now),
  )
  return automationViewOf(saved, steps, await stateRowOf(context, row.id))
}

const released = async (
  context: DashboardContext,
  row: DashboardAutomationRow,
  now: number,
): Promise<void> => {
  const session = automationSession(context.store, context.ports)
  const count = await releaseParked(session, row.workspaceId, row.id)
  const more = count >= DASHBOARD_SQL_FIND_MAX
  await context.store.adjust(
    DASHBOARD_COLLECTIONS.AUTOMATION_STATES,
    row.workspaceId,
    row.id,
    {
      at: now,
      set: { releasing: more, sweepCursor: null, dueAt: more ? now : nextSweepAt(row, now) },
    },
    blankState(row.workspaceId, row.id, now),
  )
}

export const pauseAutomation = async (
  context: DashboardContext,
  input: z.output<typeof automationPauseInput>,
) => {
  const row = await automationRowOf(context, input.id)
  if (row.status !== DASHBOARD_AUTOMATION_STATUSES.ACTIVE) {
    throw refused(DASHBOARD_REFUSALS.AUTOMATION_NOT_ACTIVE)
  }
  const now = context.ports.now()
  const saved = await context.store.put(DASHBOARD_COLLECTIONS.AUTOMATIONS, {
    ...row,
    updatedAt: now,
    status: DASHBOARD_AUTOMATION_STATUSES.PAUSED,
    pauseMode: input.runs,
    pausedReason: DASHBOARD_AUTOMATION_PAUSE_REASONS.MANUAL,
    pausedDetail: '',
    cancelBefore: input.runs === DASHBOARD_PAUSE_MODES.CANCEL ? now : row.cancelBefore,
  })
  if (input.runs === DASHBOARD_PAUSE_MODES.HOLD) {
    await context.store.adjust(DASHBOARD_COLLECTIONS.AUTOMATION_STATES, row.workspaceId, row.id, {
      at: now,
      set: { dueAt: null, sweepCursor: null },
    })
  } else await released(context, saved, now)
  return automationViewOf(
    saved,
    await stepsOf(context, row.id, 0),
    await stateRowOf(context, row.id),
  )
}

export const resumeAutomation = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await automationRowOf(context, input.id)
  if (row.status === DASHBOARD_AUTOMATION_STATUSES.ACTIVE) {
    throw refused(DASHBOARD_REFUSALS.AUTOMATION_ACTIVE)
  }
  if (row.live === null) throw refused(DASHBOARD_REFUSALS.AUTOMATION_UNPUBLISHED)
  const now = context.ports.now()
  const saved = await context.store.put(DASHBOARD_COLLECTIONS.AUTOMATIONS, {
    ...row,
    updatedAt: now,
    status: DASHBOARD_AUTOMATION_STATUSES.ACTIVE,
    pauseMode: null,
    pausedReason: null,
    pausedDetail: '',
  })
  await released(context, saved, now)
  return automationViewOf(
    saved,
    await stepsOf(context, row.id, 0),
    await stateRowOf(context, row.id),
  )
}

export const removeAutomation = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await automationRowOf(context, input.id)
  const { store } = context
  await store.remove(DASHBOARD_COLLECTIONS.AUTOMATIONS, row.workspaceId, row.id)
  for (let version = 0; version <= row.version; version += 1) {
    await store.remove(
      DASHBOARD_COLLECTIONS.AUTOMATION_FLOWS,
      row.workspaceId,
      flowIdOf(row.id, version),
    )
  }
  await store.remove(DASHBOARD_COLLECTIONS.AUTOMATION_STATES, row.workspaceId, row.id)
  await releaseParked(automationSession(store, context.ports), row.workspaceId, row.id)
  return removedOf(DASHBOARD_OBJECTS.AUTOMATION, row.id)
}

export const duplicateAutomation = async (
  context: DashboardContext,
  input: z.output<typeof automationDuplicateInput>,
) => {
  const row = await automationRowOf(context, input.id)
  const name = input.name ?? `${row.name}${DASHBOARD_COPY_SUFFIX}`.slice(0, DASHBOARD_NAME_MAX)
  return draftSaved(context, name, row.description, {
    trigger: row.trigger,
    settings: row.settings,
    steps: await stepsOf(context, row.id, 0),
  })
}

const personOf = async (
  context: DashboardContext,
  row: DashboardAutomationRow,
  input: z.output<typeof automationEnrollInput>,
): Promise<[string, DashboardContactRow | null]> => {
  const { store } = context
  const { workspaceId } = context.actor
  if (input.contactId) {
    const contact = await store.get(DASHBOARD_COLLECTIONS.CONTACTS, workspaceId, input.contactId)
    if (!contact) throw refused(DASHBOARD_REFUSALS.CONTACT_MISSING)
    return [contact.email, contact]
  }
  if (!input.email) throw refused(DASHBOARD_REFUSALS.PERSON_MISSING)
  return [input.email, await contactByEmail(store, workspaceId, input.email)]
}

export const enrollAutomation = async (
  context: DashboardContext,
  input: z.output<typeof automationEnrollInput>,
) => {
  const row = await automationRowOf(context, input.id)
  if (row.status !== DASHBOARD_AUTOMATION_STATUSES.ACTIVE || row.live === null) {
    throw refused(DASHBOARD_REFUSALS.AUTOMATION_OFF)
  }
  const [email, contact] = await personOf(context, row, input)
  const session = automationSession(context.store, context.ports)
  const run = await enterRun(session, {
    automation: row,
    email,
    contactId: contact?.id ?? null,
    source: DASHBOARD_RUN_SOURCES.MANUAL,
    data: input.data ?? {},
    depth: 0,
  })
  if (!run) throw refused(DASHBOARD_REFUSALS.RUN_EXISTS)
  const advanced = await advanceRun(session, run)
  await flushCounts(session)
  return runViewOf(advanced)
}

export const testAutomation = async (
  context: DashboardContext,
  input: z.output<typeof automationTestInput>,
) => {
  const row = await automationRowOf(context, input.id)
  const steps = await stepsOf(context, row.id, 0)
  const [first] = steps
  if (!first) {
    throw refusedBecause(DASHBOARD_REFUSALS.AUTOMATION_INCOMPLETE, DASHBOARD_PROBLEM_NO_STEPS)
  }
  await ready(context, {
    trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.MANUAL },
    settings: row.settings,
    steps,
  })
  const { store, ports } = context
  const contact = await contactByEmail(store, row.workspaceId, input.email)
  const session = automationSession(store, ports)
  session.inline = DASHBOARD_RUN_INLINE_MAX
  const seed = {
    automation: row,
    email: input.email,
    contactId: contact?.id ?? null,
    source: DASHBOARD_RUN_SOURCES.TEST,
    data: input.data ?? {},
    depth: 0,
  }
  const run = await advanceRun(
    session,
    { ...blankRun(seed, ports.id(DASHBOARD_ID_PREFIXES.RUN), first.id, ports.now()), test: true },
    steps,
  )
  const settled =
    run.status === DASHBOARD_RUN_STATUSES.RUNNING
      ? await endedFor(session, row, run, DASHBOARD_RUN_REASONS.STEP_FAILED)
      : run
  await flushCounts(session)
  return runViewOf(settled)
}

export const automationsCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUTOMATIONS,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Create automation',
  description:
    'Creates a draft automation: what starts it, its steps and its rules. Nothing runs until it is published.',
  ask: 'Create an automation that welcomes people when they sign up.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.AUTOMATIONS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_AUTOMATIONS },
  input: automationCreateInput,
  output: automationView,
  sample: {
    name: 'Welcome',
    trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT, event: 'user.signed_up' },
    steps: [
      {
        id: 'welcome',
        kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
        from: 'Acme <hello@mail.example.com>',
        subject: 'Welcome to Acme',
        html: '<p>Glad you are here.</p>',
      },
    ],
  },
  run: createAutomation,
})

export const automationsUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUTOMATIONS,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update automation',
  description:
    'Changes the copy you edit: the name, what starts it, its steps or its rules. What is running stays as it was until you publish.',
  ask: 'Rename auto_welcome to Welcome series.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.AUTOMATIONS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_AUTOMATION },
  input: automationUpdateInput,
  output: automationView,
  sample: { id: 'auto_welcome', name: 'Welcome series' },
  run: updateAutomation,
})

export const automationsPublish = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUTOMATIONS,
  call: DASHBOARD_CALLS.PUBLISH,
  title: 'Publish automation',
  description:
    'Makes the copy you edit the one that runs, as a new version, and starts a draft. People already in it finish the version they entered on. It is refused while something is missing, and the answer says what.',
  ask: 'Publish auto_teams.',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { destructive: true, idempotent: true },
  scope: DASHBOARD_SCOPES.AUTOMATIONS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_AUTOMATION_PUBLISH },
  input: byId,
  output: automationView,
  sample: { id: 'auto_teams' },
  run: publishAutomation,
})

export const automationsPause = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUTOMATIONS,
  call: DASHBOARD_CALLS.PAUSE,
  title: 'Pause automation',
  description:
    'Pauses an active automation, so nobody new enters. The people already in it are held where they are, finish, or are taken out, as you choose.',
  ask: 'Pause auto_welcome.',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { destructive: true, idempotent: true },
  scope: DASHBOARD_SCOPES.AUTOMATIONS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_AUTOMATION_PAUSE },
  input: automationPauseInput,
  output: automationView,
  sample: { id: 'auto_welcome' },
  run: pauseAutomation,
})

export const automationsResume = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUTOMATIONS,
  call: DASHBOARD_CALLS.RESUME,
  title: 'Resume automation',
  description:
    'Starts a paused automation again. The people who were held go on from where they stopped.',
  ask: 'Resume auto_winback.',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { destructive: true, idempotent: true },
  scope: DASHBOARD_SCOPES.AUTOMATIONS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_AUTOMATION_RESUME },
  input: byId,
  output: automationView,
  sample: { id: 'auto_winback' },
  run: resumeAutomation,
})

export const automationsGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUTOMATIONS,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve automation',
  description:
    'One automation: the copy you edit with what is missing in it, and what happened at each step.',
  ask: 'How is the welcome series doing?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.AUTOMATIONS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_AUTOMATION },
  input: byId,
  output: automationView,
  sample: { id: 'auto_welcome' },
  run: getAutomation,
})

export const automationsList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUTOMATIONS,
  call: DASHBOARD_CALLS.LIST,
  title: 'List automations',
  description:
    'The automations of the workspace, newest first, by status and search, each with what its runs have done.',
  ask: 'Which automations are paused?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.AUTOMATIONS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_AUTOMATIONS },
  input: automationListInput,
  output: listOf(automationSummaryView),
  sample: { status: DASHBOARD_AUTOMATION_STATUSES.PAUSED },
  run: listAutomations,
})

export const automationsRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUTOMATIONS,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete automation',
  description: 'Deletes an automation with its versions. The runs still going end at their next step.',
  ask: 'Delete auto_teams.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.AUTOMATIONS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_AUTOMATION },
  input: byId,
  output: removedView,
  sample: { id: 'auto_teams' },
  run: removeAutomation,
})

export const automationsDuplicate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUTOMATIONS,
  call: DASHBOARD_CALLS.DUPLICATE,
  title: 'Duplicate automation',
  description: 'Copies the automation you edit into a new draft, with its trigger, steps and rules.',
  ask: 'Make a copy of auto_welcome.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.AUTOMATIONS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_AUTOMATION_DUPLICATE },
  input: automationDuplicateInput,
  output: automationView,
  sample: { id: 'auto_welcome' },
  run: duplicateAutomation,
})

export const automationsEnroll = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUTOMATIONS,
  call: DASHBOARD_CALLS.ENROLL,
  title: 'Enrol in automation',
  description:
    'Starts a run of an active automation for one person, whatever its trigger is. The rule for entering again still holds.',
  ask: 'Put ada@example.com into auto_welcome.',
  effect: DASHBOARD_EFFECTS.SEND,
  scope: DASHBOARD_SCOPES.AUTOMATIONS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_AUTOMATION_ENROLL },
  input: automationEnrollInput,
  output: runView,
  sample: { id: 'auto_welcome', email: 'ada@example.com' },
  run: enrollAutomation,
})

export const automationsTest = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUTOMATIONS,
  call: DASHBOARD_CALLS.TEST,
  title: 'Test automation',
  description:
    'Walks the copy you edit once, now, for one address. Its emails are really sent, with "[Test]" before the subject. Waits are skipped, a wait for an event takes its `no` path, and steps that change contacts or call webhooks are skipped. Nothing is counted.',
  ask: 'Test auto_teams with my address.',
  effect: DASHBOARD_EFFECTS.SEND,
  scope: DASHBOARD_SCOPES.AUTOMATIONS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_AUTOMATION_TEST },
  input: automationTestInput,
  output: runView,
  sample: { id: 'auto_teams', email: 'ada@example.com' },
  run: testAutomation,
})

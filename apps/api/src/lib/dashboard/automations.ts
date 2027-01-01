import {
  DASHBOARD_AUTOMATION_FLOW_MAX_BYTES,
  DASHBOARD_AUTOMATION_PAUSE_REASONS,
  DASHBOARD_AUTOMATION_RESUMED,
  DASHBOARD_AUTOMATION_SETTINGS,
  DASHBOARD_AUTOMATION_STATUSES,
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_AUTOMATION_TRIGGER,
  DASHBOARD_AUTOMATION_TRIGGER_KINDS,
  DASHBOARD_AUTOMATION_VERSIONS_PAGE,
  DASHBOARD_AUTOMATION_VERSIONS_PAGE_MAX,
  DASHBOARD_COPY_SUFFIX,
  DASHBOARD_FIELD_SEPARATOR,
  DASHBOARD_PAUSE_MODES,
  DASHBOARD_PROBLEM_AUDIENCE,
  DASHBOARD_PROBLEM_CODES,
  DASHBOARD_PROBLEM_MODEL,
  DASHBOARD_PROBLEM_NO_BODY,
  DASHBOARD_PROBLEM_NO_STEPS,
  DASHBOARD_PROBLEM_NO_SUBJECT,
  DASHBOARD_PROBLEM_SENDER,
  DASHBOARD_PROBLEM_TEMPLATE,
  DASHBOARD_PROBLEM_WEBHOOK,
  DASHBOARD_PROMPT_FIELD,
  DASHBOARD_RUN_INLINE_MAX,
  DASHBOARD_RUN_REASONS,
  DASHBOARD_RUN_SOURCES,
  DASHBOARD_RUN_STATUSES,
  DASHBOARD_STEPS_FIELD,
  DASHBOARD_STEP_HOLDER,
  DASHBOARD_SYSTEM_EVENTS,
  DASHBOARD_TOOL_BACKFILL_REFUSED,
  DASHBOARD_TOOL_GOODBYE_REFUSED,
  DASHBOARD_TOOL_TO_REFUSED,
  DASHBOARD_TOOL_WITHHELD_SETTINGS,
  DASHBOARD_TRIGGER_FIELD,
  dashboardMarketingProblem,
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
import {
  DASHBOARD_BODY_MAX,
  DASHBOARD_NAME_MAX,
  DASHBOARD_PAGE_SIZE_MAX,
  DASHBOARD_TEXT_MAX,
} from '#api/constants/dashboard'
import { DASHBOARD_EMAIL_KEY } from '#api/constants/dashboard-broadcasts'
import { DASHBOARD_DESIGN_FIELD, dashboardDesignHtmlMessage } from '#api/constants/dashboard-design'
import {
  DASHBOARD_PROBLEM_TOPIC,
  DASHBOARD_STEP_TOPIC_FIELD,
  dashboardStepTopicMissing,
} from '#api/constants/dashboard-email-topics'
import { DASHBOARD_SQL_FIND_MAX } from '#api/constants/dashboard-sql'
import { DASHBOARD_LOOKUP_LANES } from '#api/constants/dashboard-trips'
import {
  advanceRun,
  backfillable,
  backfilling,
  blankRun,
  endedFor,
  enterRun,
  nextSweepAt,
  pausedByLimit,
  releaseParked,
} from '#api/lib/dashboard/automation-engine'
import {
  definitionText,
  flowIdOf,
  flowProblems,
  normalizedSteps,
  settingsOf,
  waitsOf,
} from '#api/lib/dashboard/automation-flow'
import {
  automationSummaryView,
  automationVersionSummaryView,
  automationVersionView,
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
  flowOf,
  flushCounts,
  holdAutomation,
  senderDomainOf,
  topicRowOf,
} from '#api/lib/dashboard/automation-session'
import {
  automationRowOf,
  automationSummaryOf,
  automationVersionSummaryOf,
  automationViewOf,
  runViewOf,
  stateRowOf,
  stepsOf,
} from '#api/lib/dashboard/automation-views'
import { begun } from '#api/lib/dashboard/ask-once'
import { changedRow } from '#api/lib/dashboard/changed-row'
import { compileDesign } from '#api/lib/dashboard/design-render'
import { designWithIds } from '#api/lib/dashboard/design-schemas'
import { contactByEmail } from '#api/lib/dashboard/contact-rows'
import { publishedTemplateOf } from '#api/lib/dashboard/template-named'
import { stepEmailSource } from '#api/lib/dashboard/automation-send'
import { priorSendsNoted } from '#api/lib/dashboard/automation-cap'
import { slotsIn } from '#api/lib/dashboard/slots'
import { templateBodyOf } from '#api/lib/dashboard/template-body'
import { storedWithRoom } from '#api/lib/dashboard/text-room'
import { invalidBecause, notFound, refused, refusedBecause } from '#api/lib/dashboard/errors'
import { inLanes } from '#api/lib/dashboard/lanes'
import { marketingStepOf } from '#api/lib/dashboard/marketing-steps'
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
  DashboardAutomationFlowRow,
  DashboardAutomationProblem,
  DashboardAutomationRow,
  DashboardAutomationSession,
  DashboardAutomationStateRow,
  DashboardAutomationStep,
  DashboardAutomationStepDraft,
  DashboardAutomationTrigger,
  DashboardDesignedStep,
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
    .describe('The rules of the automation. What you leave out keeps its default: `timezone` `UTC`, `reentry` `after_exit` with `reentryAfterDays` 0, `respectUnsubscribes` `true`, no `exitOn` events, and `null` for `window`, `frequencyCap` and `timezoneProperty`.'),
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
      'What happens to the people already in it: `hold` keeps them where they are until you resume, `finish` lets them go on to the end, `cancel` ends each run at its next step, so a waiting run ends when its wait is over. Without it they are held.',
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

export const automationVersionsInput = byId.extend({
  limit: z.coerce
    .number<number>()
    .int()
    .min(1)
    .max(DASHBOARD_PAGE_SIZE_MAX)
    .default(DASHBOARD_AUTOMATION_VERSIONS_PAGE)
    .describe(
      'How many versions to return, from 1 to 100, as every list takes. A page holds 20 at most, since a flow can be a megabyte, and `hasMore` says when there are more. Without it you get 10.',
    ),
  offset: z.coerce
    .number<number>()
    .int()
    .min(0)
    .default(0)
    .describe('How many versions to skip. Use it with `limit` to read the next page.'),
})

export const automationVersionInput = byId.extend({
  version: z.coerce
    .number<number>()
    .int()
    .min(1)
    .describe('The number of the version. The first publish is 1.'),
})

export const automationTestInput = byId.extend({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email()
    .max(DASHBOARD_NAME_MAX)
    .describe('The address the test runs for, as the person of the run. Its emails go there, except those of a step with `to`.'),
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

const sameDesign = (
  held: DashboardAutomationStep | undefined,
  design: DashboardAutomationStep['design'],
): held is DashboardDesignedStep =>
  held?.design !== undefined &&
  typeof held.html === 'string' &&
  JSON.stringify(held.design) === JSON.stringify(design)

export const designedSteps = async (
  steps: DashboardAutomationStepDraft[],
  held: DashboardAutomationStep[],
): Promise<DashboardAutomationStep[]> => {
  const before = new Map(held.map((step) => [step.id, step]))
  const made: DashboardAutomationStep[] = []
  for (const [index, step] of steps.entries()) {
    const { design: draft, ...rest } = step
    if (!draft) {
      made.push(rest)
      continue
    }
    const design = designWithIds(draft)
    const was = before.get(step.id)
    const body = sameDesign(was, design)
      ? { html: was.html, text: was.text ?? '' }
      : await compileDesign(design)
    if (body.html.length > DASHBOARD_BODY_MAX) {
      const field = [DASHBOARD_STEPS_FIELD, index, DASHBOARD_DESIGN_FIELD].join(
        DASHBOARD_FIELD_SEPARATOR,
      )
      throw invalidBecause(`${field}: ${dashboardDesignHtmlMessage(DASHBOARD_STEP_HOLDER)}`)
    }
    made.push({ ...rest, design, html: body.html, text: body.text })
  }
  return made
}

const flowSaved = (
  context: DashboardContext,
  automationId: string,
  version: number,
  steps: DashboardAutomationStep[],
  now: number,
  published: DashboardAutomationRow | null,
): Promise<DashboardAutomationFlowRow> =>
  storedWithRoom(context, DASHBOARD_COLLECTIONS.AUTOMATION_FLOWS, {
    id: flowIdOf(automationId, version),
    workspaceId: context.actor.workspaceId,
    createdAt: now,
    updatedAt: now,
    automationId,
    version,
    steps,
    trigger: published?.trigger ?? null,
    settings: published ? settingsOf(published.settings) : null,
    publishedAt: published ? now : null,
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
  const draft = draftRow(context, name, about, definition, now)
  const [row, state] = await Promise.all([
    context.store.put(DASHBOARD_COLLECTIONS.AUTOMATIONS, draft),
    context.store.put(
      DASHBOARD_COLLECTIONS.AUTOMATION_STATES,
      blankState(draft.workspaceId, draft.id, now),
    ),
    flowSaved(context, draft.id, 0, definition.steps, now, null),
  ])
  return automationViewOf(context, row, definition.steps, state)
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
  const states = await context.store.getMany(
    DASHBOARD_COLLECTIONS.AUTOMATION_STATES,
    context.actor.workspaceId,
    page.data.map((row) => row.id),
  )
  const byAutomation = new Map(states.map((state) => [state.id, state]))
  return {
    ...page,
    data: page.data.map((row) => automationSummaryOf(row, byAutomation.get(row.id) ?? null)),
  }
}

export const getAutomation = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const [row, steps, state] = await Promise.all([
    automationRowOf(context, input.id),
    stepsOf(context, input.id, 0),
    stateRowOf(context, input.id),
  ])
  return automationViewOf(context, row, steps, state)
}

const draftSteps = (
  context: DashboardContext,
  id: string,
): (() => Promise<DashboardAutomationStep[]>) => {
  const first = begun(stepsOf(context, id, 0))
  const tries: Promise<DashboardAutomationStep[]>[] = [first]
  return () => tries.pop() ?? stepsOf(context, id, 0)
}

const stateSet = async (
  context: DashboardContext,
  id: string,
  now: number,
  set: Partial<DashboardAutomationStateRow>,
): Promise<DashboardAutomationStateRow | null> => {
  const { store } = context
  const { workspaceId } = context.actor
  const collection = DASHBOARD_COLLECTIONS.AUTOMATION_STATES
  const changed = await store.amend(collection, workspaceId, id, { at: now, set })
  if (changed) return changed
  await store.adjust(
    collection,
    workspaceId,
    id,
    { at: now, set },
    blankState(workspaceId, id, now),
  )
  return stateRowOf(context, id)
}

const topicsNamed = async (
  context: DashboardContext,
  steps: DashboardAutomationStep[],
): Promise<DashboardAutomationStep[]> => {
  const named = steps.filter((step) => Boolean(step.topicId))
  if (named.length === 0) return steps
  const held = await context.store.getMany(
    DASHBOARD_COLLECTIONS.TOPICS,
    context.actor.workspaceId,
    [...new Set(named.map((step) => step.topicId ?? ''))],
  )
  const known = new Set(held.map((topic) => topic.id))
  const stray = named.find((step) => !known.has(step.topicId ?? ''))
  if (stray) {
    throw refusedBecause(DASHBOARD_REFUSALS.TOPIC_MISSING, dashboardStepTopicMissing(stray.id))
  }
  return steps
}

export const createAutomation = async (
  context: DashboardContext,
  input: z.output<typeof automationCreateInput>,
) =>
  draftSaved(context, input.name, input.description ?? '', {
    trigger: input.trigger ?? DASHBOARD_AUTOMATION_TRIGGER,
    settings: { ...DASHBOARD_AUTOMATION_SETTINGS, ...input.settings },
    steps: await topicsNamed(
      context,
      sized(normalizedSteps(await designedSteps(input.steps ?? [], []))),
    ),
  })

const automationChanged = async (
  context: DashboardContext,
  id: string,
  change: (
    row: DashboardAutomationRow,
  ) => DashboardAutomationRow | Promise<DashboardAutomationRow>,
  allowed?: (row: DashboardAutomationRow) => void,
  known?: DashboardAutomationRow,
): Promise<DashboardAutomationRow> => {
  const changed = await changedRow(context.store, DASHBOARD_COLLECTIONS.AUTOMATIONS, {
    known,
    read: async () => {
      const row = await automationRowOf(context, id)
      allowed?.(row)
      return row
    },
    change,
    held: ({ status, version }) => ({ status, version }),
  })
  if (!changed) throw notFound(DASHBOARD_OBJECTS.AUTOMATION, id)
  return changed.after
}

export const updateAutomation = async (
  context: DashboardContext,
  input: z.output<typeof automationUpdateInput>,
) => {
  const now = context.ports.now()
  let steps: DashboardAutomationStep[] = []
  const draft = draftSteps(context, input.id)
  const saved = await automationChanged(context, input.id, async (row) => {
    const live = begun(liveStepsOf(context, row))
    const held = await draft()
    steps = input.steps
      ? await topicsNamed(context, sized(normalizedSteps(await designedSteps(input.steps, held))))
      : held
    const trigger = input.trigger ?? row.trigger
    const settings = { ...settingsOf(row.settings), ...input.settings }
    return {
      ...row,
      updatedAt: now,
      name: input.name ?? row.name,
      description: input.description ?? row.description,
      trigger,
      settings,
      stepCount: steps.length,
      changed: changedFromLive(row, { trigger, settings, steps }, await live),
    }
  })
  const [state] = await Promise.all([
    stateRowOf(context, saved.id),
    input.steps ? flowSaved(context, saved.id, 0, steps, now, null) : null,
  ])
  return automationViewOf(context, saved, steps, state)
}

const liveStepsOf = (
  context: DashboardContext,
  row: DashboardAutomationRow,
): Promise<DashboardAutomationStep[]> =>
  row.live === null ? Promise.resolve([]) : stepsOf(context, row.id, row.version)

const changedFromLive = (
  row: DashboardAutomationRow,
  definition: DashboardAutomationDefinition,
  steps: DashboardAutomationStep[],
): boolean =>
  row.live !== null &&
  definitionText(definition) !==
    definitionText({
      trigger: row.live.trigger,
      settings: settingsOf(row.live.settings),
      steps,
    })

const versionOf = async (
  context: DashboardContext,
  input: z.output<typeof automationVersionInput>,
): Promise<[DashboardAutomationRow, DashboardAutomationFlowRow]> => {
  const id = flowIdOf(input.id, input.version)
  const { workspaceId } = context.actor
  const held = begun(context.store.get(DASHBOARD_COLLECTIONS.AUTOMATION_FLOWS, workspaceId, id))
  const row = await automationRowOf(context, input.id)
  const flow = input.version <= row.version ? await held : null
  if (!flow) throw notFound(DASHBOARD_OBJECTS.AUTOMATION_VERSION, id)
  return [row, flow]
}

export const listAutomationVersions = async (
  context: DashboardContext,
  input: z.output<typeof automationVersionsInput>,
) => {
  const row = await automationRowOf(context, input.id)
  const newest = row.version - input.offset
  const wanted = Array.from(
    { length: Math.max(0, Math.min(input.limit, DASHBOARD_AUTOMATION_VERSIONS_PAGE_MAX, newest)) },
    (_, index) => flowIdOf(row.id, newest - index),
  )
  const flows = await context.store.getMany(
    DASHBOARD_COLLECTIONS.AUTOMATION_FLOWS,
    row.workspaceId,
    wanted,
  )
  return {
    object: DASHBOARD_OBJECTS.LIST,
    data: flows
      .toSorted((one, other) => other.version - one.version)
      .map((flow) => automationVersionSummaryOf(row, flow)),
    total: row.version,
    hasMore: newest - wanted.length > 0,
  }
}

export const getAutomationVersion = async (
  context: DashboardContext,
  input: z.output<typeof automationVersionInput>,
): Promise<z.input<typeof automationVersionView>> => {
  const [row, flow] = await versionOf(context, input)
  return { ...automationVersionSummaryOf(row, flow), steps: flow.steps }
}

export const restoreAutomation = async (
  context: DashboardContext,
  input: z.output<typeof automationVersionInput>,
) => {
  const [held, flow] = await versionOf(context, input)
  const now = context.ports.now()
  const { steps } = flow
  const saved = await automationChanged(
    context,
    input.id,
    async (row) => {
      const trigger = flow.trigger ?? row.trigger
      const settings = settingsOf(flow.settings ?? row.settings)
      const live = await liveStepsOf(context, row)
      return {
        ...row,
        updatedAt: now,
        trigger,
        settings,
        stepCount: steps.length,
        changed: changedFromLive(row, { trigger, settings, steps }, live),
      }
    },
    undefined,
    held,
  )
  const [state] = await Promise.all([
    stateRowOf(context, saved.id),
    flowSaved(context, saved.id, 0, steps, now, null),
  ])
  return automationViewOf(context, saved, steps, state)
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

const stepProblems = async (
  context: DashboardContext,
  session: DashboardAutomationSession,
  step: DashboardAutomationStep,
): Promise<DashboardAutomationProblem[]> => {
  const { store } = context
  const { workspaceId } = context.actor
  const found: DashboardAutomationProblem[] = []
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL) {
    const template = step.template
      ? await publishedTemplateOf(store, workspaceId, step.template)
      : null
    const sender = step.from || (template ? templateBodyOf(template.published ?? template).from : '')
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
  if (step.topicId && !(await topicRowOf(session, workspaceId, step.topicId))) {
    found.push(deepProblem(step.id, DASHBOARD_STEP_TOPIC_FIELD, DASHBOARD_PROBLEM_TOPIC))
  }
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.ASK_AI && !context.ports.model) {
    found.push(deepProblem(step.id, DASHBOARD_PROMPT_FIELD, DASHBOARD_PROBLEM_MODEL))
  }
  return found
}

const audienceProblems = async (
  { store, actor }: DashboardContext,
  definition: DashboardAutomationDefinition,
): Promise<DashboardAutomationProblem[]> => {
  const named = audienceIdsOf(definition)
  if (named.length === 0) return []
  const held = await store.getMany(
    DASHBOARD_COLLECTIONS.AUDIENCES,
    actor.workspaceId,
    named.map(([, audienceId]) => audienceId),
  )
  const known = new Set(held.map((audience) => audience.id))
  return named.flatMap(([step, audienceId]) => {
    const field = step ? 'audienceId' : DASHBOARD_TRIGGER_FIELD
    return known.has(audienceId) ? [] : [deepProblem(step, field, DASHBOARD_PROBLEM_AUDIENCE)]
  })
}

const deepProblems = async (
  context: DashboardContext,
  definition: DashboardAutomationDefinition,
): Promise<DashboardAutomationProblem[]> => {
  const session = automationSession(context.store, context.ports)
  const [inSteps, inAudiences] = await Promise.all([
    inLanes(definition.steps, DASHBOARD_LOOKUP_LANES, (step) =>
      stepProblems(context, session, step),
    ),
    audienceProblems(context, definition),
  ])
  return [...inSteps.flat(), ...inAudiences]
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

const marketingAllowed = (
  { ports }: DashboardContext,
  definition: DashboardAutomationDefinition,
): void => {
  if (!ports.bulkRefusal) return
  const step = marketingStepOf(definition)
  if (step === null) return
  throw refusedBecause(
    DASHBOARD_REFUSALS.AUTOMATION_INCOMPLETE,
    dashboardStepProblem(step, dashboardMarketingProblem(ports.bulkRefusal)),
  )
}

export const publishAutomation = async (
  context: DashboardContext,
  input: z.output<typeof byId>,
) => {
  const now = context.ports.now()
  let steps: DashboardAutomationStep[] = []
  const draft = draftSteps(context, input.id)
  const saved = await automationChanged(context, input.id, async (row) => {
    const settings = settingsOf(row.settings)
    const version = row.version + 1
    steps = await draft()
    const definition = { trigger: row.trigger, settings, steps }
    await ready(context, definition)
    marketingAllowed(context, definition)
    await flowSaved(context, row.id, version, steps, now, row)
    return {
      ...row,
      updatedAt: now,
      status:
        row.status === DASHBOARD_AUTOMATION_STATUSES.DRAFT
          ? DASHBOARD_AUTOMATION_STATUSES.ACTIVE
          : row.status,
      version,
      publishedAt: now,
      changed: false,
      settings,
      live: { trigger: row.trigger, settings, waits: waitsOf(steps) },
    }
  })
  const goesOn = pausedByLimit(saved) || backfilling(await stateRowOf(context, saved.id))
  const [state] = await Promise.all([
    stateSet(context, saved.id, now, {
      dueAt: goesOn ? now : nextSweepAt(saved, now),
      sweepCursor: null,
    }),
    priorSendsNoted(context.store, saved.workspaceId, saved.live?.settings.frequencyCap, now),
  ])
  return automationViewOf(context, saved, steps, state)
}

const released = async (
  context: DashboardContext,
  row: DashboardAutomationRow,
  now: number,
): Promise<DashboardAutomationStateRow | null> => {
  const session = automationSession(context.store, context.ports)
  const [count, held] = await Promise.all([
    releaseParked(session, row.workspaceId, row.id),
    stateRowOf(context, row.id),
  ])
  const more = count >= DASHBOARD_SQL_FIND_MAX
  return stateSet(context, row.id, now, {
    releasing: more,
    sweepCursor: null,
    dueAt: more || backfilling(held) ? now : nextSweepAt(row, now),
  })
}

export const pauseAutomation = async (
  context: DashboardContext,
  input: z.output<typeof automationPauseInput>,
) => {
  const now = context.ports.now()
  const steps = begun(stepsOf(context, input.id, 0))
  const saved = await automationChanged(
    context,
    input.id,
    (row) => ({
      ...row,
      updatedAt: now,
      status: DASHBOARD_AUTOMATION_STATUSES.PAUSED,
      pauseMode: input.runs,
      pausedReason: DASHBOARD_AUTOMATION_PAUSE_REASONS.MANUAL,
      pausedDetail: '',
      cancelBefore: input.runs === DASHBOARD_PAUSE_MODES.CANCEL ? now : row.cancelBefore,
    }),
    (row) => {
      if (row.status !== DASHBOARD_AUTOMATION_STATUSES.ACTIVE && !pausedByLimit(row)) {
        throw refused(DASHBOARD_REFUSALS.AUTOMATION_NOT_ACTIVE)
      }
    },
  )
  const state =
    input.runs === DASHBOARD_PAUSE_MODES.HOLD
      ? await context.store.amend(
          DASHBOARD_COLLECTIONS.AUTOMATION_STATES,
          saved.workspaceId,
          saved.id,
          { at: now, set: { dueAt: null, sweepCursor: null } },
        )
      : await released(context, saved, now)
  return automationViewOf(context, saved, await steps, state)
}

export const resumeAutomation = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const now = context.ports.now()
  const steps = begun(stepsOf(context, input.id, 0))
  const saved = await automationChanged(
    context,
    input.id,
    (row) => ({ ...row, updatedAt: now, ...DASHBOARD_AUTOMATION_RESUMED }),
    (row) => {
      if (row.status === DASHBOARD_AUTOMATION_STATUSES.ACTIVE) {
        throw refused(DASHBOARD_REFUSALS.AUTOMATION_ACTIVE)
      }
      if (row.live === null) throw refused(DASHBOARD_REFUSALS.AUTOMATION_UNPUBLISHED)
    },
  )
  const state = await released(context, saved, now)
  return automationViewOf(context, saved, await steps, state)
}

export const removeAutomation = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await automationRowOf(context, input.id)
  const { store } = context
  await store.remove(DASHBOARD_COLLECTIONS.AUTOMATIONS, row.workspaceId, row.id)
  await Promise.all([
    store.removeMany(
      DASHBOARD_COLLECTIONS.AUTOMATION_FLOWS,
      row.workspaceId,
      Array.from({ length: row.version + 1 }, (_, version) => flowIdOf(row.id, version)),
    ),
    store.remove(DASHBOARD_COLLECTIONS.AUTOMATION_STATES, row.workspaceId, row.id),
    releaseParked(automationSession(store, context.ports), row.workspaceId, row.id),
  ])
  return removedOf(DASHBOARD_OBJECTS.AUTOMATION, row.id)
}

export const duplicateAutomation = async (
  context: DashboardContext,
  input: z.output<typeof automationDuplicateInput>,
) => {
  const steps = begun(stepsOf(context, input.id, 0))
  const row = await automationRowOf(context, input.id)
  const name = input.name ?? `${row.name}${DASHBOARD_COPY_SUFFIX}`.slice(0, DASHBOARD_NAME_MAX)
  return draftSaved(context, name, row.description, {
    trigger: row.trigger,
    settings: settingsOf(row.settings),
    steps: await steps,
  })
}

const personOf = async (
  context: DashboardContext,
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
  const person = begun(personOf(context, input))
  const row = await automationRowOf(context, input.id)
  if (row.status !== DASHBOARD_AUTOMATION_STATUSES.ACTIVE || row.live === null) {
    throw refused(DASHBOARD_REFUSALS.AUTOMATION_OFF)
  }
  const session = automationSession(context.store, context.ports, context.defer)
  holdAutomation(session, row)
  begun(flowOf(session, row.workspaceId, row.id, row.version))
  const [email, contact] = await person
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
  const { store, ports } = context
  const person = begun(contactByEmail(store, context.actor.workspaceId, input.email))
  const draft = begun(stepsOf(context, input.id, 0))
  const row = await automationRowOf(context, input.id)
  const steps = await draft
  const [first] = steps
  if (!first) {
    throw refusedBecause(DASHBOARD_REFUSALS.AUTOMATION_INCOMPLETE, DASHBOARD_PROBLEM_NO_STEPS)
  }
  await ready(context, {
    trigger: { kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.MANUAL },
    settings: settingsOf(row.settings),
    steps,
  })
  const contact = await person
  const session = automationSession(store, ports, context.defer)
  holdAutomation(session, row)
  session.inline = DASHBOARD_RUN_INLINE_MAX
  session.asks = steps.length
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

const writesToItsPerson = ({
  to,
  variables,
}: Pick<DashboardAutomationStep, 'to' | 'variables'>): boolean =>
  slotsIn(to ?? '').some(
    (name) =>
      name === DASHBOARD_EMAIL_KEY ||
      slotsIn(variables?.[name] ?? '').includes(DASHBOARD_EMAIL_KEY),
  )

const leavesTheUnsubscribed = (
  trigger: DashboardAutomationTrigger | undefined,
  steps: readonly Pick<DashboardAutomationStep, 'kind' | 'to' | 'variables'>[],
): void => {
  if (steps.some(writesToItsPerson)) {
    throw invalidBecause(DASHBOARD_TOOL_TO_REFUSED)
  }
  if (trigger?.event !== DASHBOARD_SYSTEM_EVENTS.CONTACT_UNSUBSCRIBED) return
  if (steps.some(({ kind, to }) => kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL && !to)) {
    throw invalidBecause(DASHBOARD_TOOL_GOODBYE_REFUSED)
  }
}

const createLeavesTheUnsubscribed = async (
  _context: DashboardContext,
  input: z.output<typeof automationCreateInput>,
): Promise<void> => leavesTheUnsubscribed(input.trigger, input.steps ?? [])

const updateLeavesTheUnsubscribed = async (
  context: DashboardContext,
  input: z.output<typeof automationUpdateInput>,
): Promise<void> => {
  if (!input.trigger && !input.steps) return
  const row = await automationRowOf(context, input.id)
  leavesTheUnsubscribed(input.trigger ?? row.trigger, input.steps ?? (await stepsOf(context, row.id, 0)))
}

const backfillLeavesTheUnsubscribed = async (
  context: DashboardContext,
  input: z.output<typeof byId>,
): Promise<void> => {
  const { live } = await automationRowOf(context, input.id)
  if (live?.trigger.event === DASHBOARD_SYSTEM_EVENTS.CONTACT_UNSUBSCRIBED) {
    throw invalidBecause(DASHBOARD_TOOL_BACKFILL_REFUSED)
  }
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
  asTool: {
    brief: {
      'trigger.conditions.conditions': 'Each has the fields of a test outside a group, without `match` and `conditions`.',
      'steps.conditions': 'Each is shaped like a test in `trigger.conditions`.',
      'steps.branches.conditions': 'Each is shaped like a test in `trigger.conditions`.',
      'steps.design': 'It is shaped like the `design` of `templates_create`.',
    },
    fields: {
      settings:
        'The rules of the automation. What you leave out keeps its default: `timezone` `UTC`, `reentry` `after_exit` with `reentryAfterDays` 0, no `exitOn` events, and `null` for `window`, `frequencyCap` and `timezoneProperty`. A contact who has unsubscribed gets no email from it.',
      'steps.subscription': 'For `update_contact`: `unsubscribed`, to unsubscribe the contact.',
    },
    withheld: DASHBOARD_TOOL_WITHHELD_SETTINGS,
  },
  asToolCheck: createLeavesTheUnsubscribed,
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
  asTool: {
    brief: {
      trigger: 'It is shaped like the `trigger` of `automations_create`, and `automations_get` shows what is saved now.',
      steps: 'Each is shaped like a step of `automations_create`, and `automations_get` shows what is saved now.',
      settings: 'They are shaped like the `settings` of `automations_create`, and `automations_get` shows what is saved now.',
    },
    withheld: DASHBOARD_TOOL_WITHHELD_SETTINGS,
  },
  asToolCheck: updateLeavesTheUnsubscribed,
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
    'Makes the copy you edit the one that runs, as a new version. A draft becomes active, and a paused automation stays paused until you resume it. People already in it go on with the steps of the version they entered on, under the rules just published. It is refused while something is missing, and the answer says what.',
  ask: 'Publish auto_teams.',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { idempotent: true },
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
    'Pauses an active automation, so nobody new enters. The people already in it are held where they are, finish, or are taken out, as you choose. One that waits because the plan has no emails left can be paused too, and then it does not go on by itself.',
  ask: 'Pause auto_welcome.',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { idempotent: true },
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
  hints: { idempotent: true },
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
    'Walks the copy you edit once, now, for one address, and is refused while something a publish needs is missing. Its emails are really sent, with "[Test]" before the subject, and count toward the transactional emails of the plan and show in the metrics. Waits are skipped, a wait for an event takes its `no` path, and steps that change contacts, call webhooks or send events are skipped. The run stays out of the statistics of the automation, and its frequency cap and rule for entering again do not apply.',
  ask: 'Test auto_teams with my address.',
  effect: DASHBOARD_EFFECTS.SEND,
  scope: DASHBOARD_SCOPES.AUTOMATIONS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_AUTOMATION_TEST },
  input: automationTestInput,
  output: runView,
  sample: { id: 'auto_teams', email: 'ada@example.com' },
  run: testAutomation,
})

export const automationsVersions = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUTOMATIONS,
  call: DASHBOARD_CALLS.VERSIONS,
  title: 'List automation versions',
  description:
    'The published versions of one automation, newest first, each with what starts a run in it and its rules. Every publish makes one, and all of them are kept, because a run follows the version it entered on.',
  ask: 'Which versions of the welcome series were published?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.AUTOMATIONS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_AUTOMATION_VERSIONS },
  input: automationVersionsInput,
  output: listOf(automationVersionSummaryView),
  sample: { id: 'auto_welcome' },
  run: listAutomationVersions,
})

export const automationsVersion = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUTOMATIONS,
  call: DASHBOARD_CALLS.VERSION,
  title: 'Get automation version',
  description:
    'One published version of an automation with everything it holds: its steps, what starts a run in it and its rules.',
  ask: 'Show me version 1 of the welcome series.',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.AUTOMATIONS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_AUTOMATION_VERSION },
  input: automationVersionInput,
  output: automationVersionView,
  sample: { id: 'auto_welcome', version: 1 },
  run: getAutomationVersion,
})

export const backfillAutomation = async (
  context: DashboardContext,
  input: z.output<typeof byId>,
) => {
  const steps = begun(stepsOf(context, input.id, 0))
  const row = await automationRowOf(context, input.id)
  if (row.status !== DASHBOARD_AUTOMATION_STATUSES.ACTIVE || row.live === null) {
    throw refused(DASHBOARD_REFUSALS.AUTOMATION_OFF)
  }
  if (!backfillable(row.live.trigger)) throw refused(DASHBOARD_REFUSALS.BACKFILL_UNSUPPORTED)
  const now = context.ports.now()
  const held = await stateRowOf(context, row.id)
  const state = backfilling(held)
    ? held
    : await stateSet(context, row.id, now, {
        backfill: { cursor: 0, checked: 0, entered: 0, total: 0, startedAt: now, finishedAt: null },
        dueAt: now,
      })
  return automationViewOf(context, row, await steps, state)
}

export const automationsBackfill = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUTOMATIONS,
  call: DASHBOARD_CALLS.BACKFILL,
  title: 'Enter the people who already qualify',
  description:
    'Puts everyone who already fits the trigger of an active automation through it, as if the trigger had just fired for each of them: the members of its audience for `contact.joined`, every contact for `contact.created` and `contact.updated`, the subscribed ones for `contact.subscribed` and the unsubscribed ones for `contact.unsubscribed`. Each goes through the conditions of the trigger and the rule for entering again. It runs in the background, 50 contacts a minute, and `backfill` on the answer says how far it got. Calling it again while it runs changes nothing.',
  ask: 'Put everyone already in the Newsletter audience through the welcome automation.',
  effect: DASHBOARD_EFFECTS.SEND,
  scope: DASHBOARD_SCOPES.AUTOMATIONS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_AUTOMATION_BACKFILL },
  input: byId,
  output: automationView,
  asTool: {
    description:
      'Puts the people who already fit the trigger of an active automation through it, as if the trigger had just fired for each of them: the members of its audience for `contact.joined`, the contacts for `contact.created` and `contact.updated`, and the subscribed ones for `contact.subscribed`. An automation that starts when somebody unsubscribes is refused. Each goes through the conditions of the trigger and the rule for entering again. It runs in the background, 50 contacts a minute, and `backfill` on the answer says how far it got. Calling it again while it runs changes nothing.',
  },
  asToolCheck: backfillLeavesTheUnsubscribed,
  sample: { id: 'auto_members' },
  run: backfillAutomation,
})

export const automationsRestore = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUTOMATIONS,
  call: DASHBOARD_CALLS.RESTORE,
  title: 'Restore automation version',
  description:
    'Copies a published version back into the copy you edit: its steps, and its trigger and rules when the version kept them. What runs stays as it is until you publish again.',
  ask: 'Put the welcome series back to version 1.',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { idempotent: true },
  scope: DASHBOARD_SCOPES.AUTOMATIONS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_AUTOMATION_RESTORE },
  input: automationVersionInput,
  output: automationView,
  sample: { id: 'auto_welcome', version: 1 },
  run: restoreAutomation,
})

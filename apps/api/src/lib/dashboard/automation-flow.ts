import {
  DASHBOARD_AI_RESERVED_NAMES,
  DASHBOARD_AUTOMATION_SETTINGS,
  DASHBOARD_AUTOMATION_BRANCHES_MIN,
  DASHBOARD_AUTOMATION_CHOICES_MIN,
  DASHBOARD_AUTOMATION_SHARES_MIN,
  DASHBOARD_BACK_FIELD,
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_AUTOMATION_TRIGGER_KINDS,
  DASHBOARD_AUTOMATION_WAIT_MAX_MS,
  DASHBOARD_BRANCHES_FIELD,
  DASHBOARD_BRANCH_NAME_FIELD,
  DASHBOARD_BRANCH_TO_FIELD,
  DASHBOARD_CHOICES_FIELD,
  DASHBOARD_CONDITIONS_FIELD,
  DASHBOARD_CONDITION_KINDS,
  DASHBOARD_DESIGN_STEP_FIELD,
  DASHBOARD_DURATION_MS,
  DASHBOARD_EVENT_RESERVED,
  DASHBOARD_FIELD_CONDITIONS,
  DASHBOARD_FIELD_SEPARATOR,
  DASHBOARD_LAST_STEPS,
  DASHBOARD_LOOP_WAIT_STEPS,
  DASHBOARD_OTHERWISE_FIELD,
  DASHBOARD_PERCENT,
  DASHBOARD_PERCENT_FIELD,
  DASHBOARD_PROBLEM_BRANCHES_FEW,
  DASHBOARD_PROBLEM_BRANCH_NAME_TAKEN,
  DASHBOARD_PROBLEM_CAP_LONG,
  DASHBOARD_PROBLEM_CHOICES_FEW,
  DASHBOARD_PROBLEM_CHOICE_BLANK,
  DASHBOARD_PROBLEM_CHOICE_TAKEN,
  DASHBOARD_PROBLEM_CODES,
  DASHBOARD_PROBLEM_DESIGN_TEMPLATE,
  DASHBOARD_PROBLEM_FALLBACK_LABEL,
  DASHBOARD_PROBLEM_LABELS,
  DASHBOARD_PROBLEM_LOOP_WAIT,
  DASHBOARD_PROBLEM_NOT_EMAIL,
  DASHBOARD_PROBLEM_NO_STEPS,
  DASHBOARD_PROBLEM_ONE_ADDRESS,
  DASHBOARD_PROBLEM_SAVE_TAKEN,
  DASHBOARD_PROBLEM_SHARES_FEW,
  DASHBOARD_PROBLEM_SHARES_SUM,
  DASHBOARD_PROBLEM_SHARE_NAME_TAKEN,
  DASHBOARD_PROBLEM_SPLIT_BOTH,
  DASHBOARD_PROBLEM_TRIGGER_CONDITION,
  DASHBOARD_PROBLEM_WAIT_LONG,
  DASHBOARD_PROBLEM_WINDOW,
  DASHBOARD_SAVE_FIELD,
  DASHBOARD_SCHEDULE_INTERVALS,
  DASHBOARD_SETTINGS_CAP_FIELD,
  DASHBOARD_SETTINGS_WINDOW_FIELD,
  DASHBOARD_SHARES_FIELD,
  DASHBOARD_STEPS_FIELD,
  DASHBOARD_STEP_TITLES,
  DASHBOARD_SYSTEM_EVENT_PREFIXES,
  DASHBOARD_TRIGGER_CONDITIONS,
  DASHBOARD_TRIGGER_FIELD,
  DASHBOARD_TWO_WAY_STEPS,
  DASHBOARD_VALUE_OPERATORS,
  dashboardFlowId,
  dashboardProblemLoop,
  dashboardProblemLoopAway,
  dashboardProblemMissing,
  dashboardProblemUnknownStep,
  dashboardProblemUnreachable,
} from '#api/constants/dashboard-automations'
import { minuteOfDay } from '#api/lib/dashboard/automation-time'
import { holdsOneAddress } from '#api/lib/dashboard/mail-address'
import { slotsIn } from '#api/lib/dashboard/slots'
import type {
  DashboardAutomationDefinition,
  DashboardAutomationProblem,
  DashboardAutomationSettings,
  DashboardAutomationStep,
  DashboardAutomationTrigger,
  DashboardCondition,
  DashboardConditionLeaf,
} from '#api/types/interfaces/dashboard-automations'
import type { DashboardProblemCode } from '#api/types/types/dashboard-automations'

export const flowIdOf = (automationId: string, version: number): string =>
  dashboardFlowId(automationId, version)

export const isTwoWay = (step: DashboardAutomationStep): boolean =>
  DASHBOARD_TWO_WAY_STEPS.includes(step.kind)

export const isBranch = (step: DashboardAutomationStep): boolean =>
  step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.BRANCH

export const isShared = (step: DashboardAutomationStep): boolean =>
  step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT && step.shares !== undefined

export const isLoop = (step: DashboardAutomationStep): boolean =>
  step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.LOOP

const waitsHere = (step: DashboardAutomationStep): boolean =>
  DASHBOARD_LOOP_WAIT_STEPS.includes(step.kind) &&
  !(step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL && step.date)

const joined = (...parts: (string | number)[]): string =>
  parts.filter((part) => part !== '').join(DASHBOARD_FIELD_SEPARATOR)

export const settingsOf = (settings: DashboardAutomationSettings): DashboardAutomationSettings => ({
  ...DASHBOARD_AUTOMATION_SETTINGS,
  ...settings,
})

export const stepTitleOf = (step: DashboardAutomationStep): string =>
  step.name || DASHBOARD_STEP_TITLES[step.kind]

export const normalizedSteps = (steps: DashboardAutomationStep[]): DashboardAutomationStep[] =>
  steps.map((step, index) => {
    const { next, yes, no, ...rest } = step
    if (isBranch(step)) {
      return {
        ...rest,
        branches: (step.branches ?? []).map((branch) => ({ ...branch, to: branch.to ?? null })),
        no: no ?? null,
      }
    }
    if (isShared(step)) {
      return { ...rest, shares: (step.shares ?? []).map((share) => ({ ...share, to: share.to ?? null })) }
    }
    if (isTwoWay(step)) return { ...rest, yes: yes ?? null, no: no ?? null }
    if (DASHBOARD_LAST_STEPS.includes(step.kind)) return { ...rest, next: null }
    return { ...rest, next: next === undefined ? (steps[index + 1]?.id ?? null) : next }
  })

export const stepsById = (steps: DashboardAutomationStep[]): Map<string, DashboardAutomationStep> =>
  new Map(steps.map((step) => [step.id, step]))

export const pathsOf = (step: DashboardAutomationStep): [string, string | null][] => {
  if (isShared(step)) {
    return (step.shares ?? []).map((share, index): [string, string | null] => [
      joined(DASHBOARD_SHARES_FIELD, index, DASHBOARD_BRANCH_TO_FIELD),
      share.to ?? null,
    ])
  }
  if (isLoop(step)) {
    return [
      ['next', step.next ?? null],
      [DASHBOARD_BACK_FIELD, step.back ?? null],
    ]
  }
  if (isBranch(step)) {
    return [
      ...(step.branches ?? []).map((branch, index): [string, string | null] => [
        joined(DASHBOARD_BRANCHES_FIELD, index, DASHBOARD_BRANCH_TO_FIELD),
        branch.to ?? null,
      ]),
      [DASHBOARD_OTHERWISE_FIELD, step.no ?? null],
    ]
  }
  return isTwoWay(step)
    ? [
        ['yes', step.yes ?? null],
        ['no', step.no ?? null],
      ]
    : [['next', step.next ?? null]]
}

export const forwardPathsOf = (step: DashboardAutomationStep): [string, string | null][] =>
  isLoop(step) ? pathsOf(step).filter(([field]) => field !== DASHBOARD_BACK_FIELD) : pathsOf(step)

export const reachedAtOnce = (
  steps: DashboardAutomationStep[],
): (DashboardAutomationStep | null)[] => {
  const byId = stepsById(steps)
  const reached = new Set<string | null>()
  const queue: (string | null)[] = [steps[0]?.id ?? null]
  while (queue.length > 0) {
    const id = queue.pop() ?? null
    if (reached.has(id)) continue
    reached.add(id)
    const step = id === null ? undefined : byId.get(id)
    if (step && !waitsHere(step)) queue.push(...pathsOf(step).map(([, next]) => next))
  }
  return [...reached].map((id) => (id === null ? null : (byId.get(id) ?? null)))
}

export const waitsOf = (steps: DashboardAutomationStep[]): string[] => [
  ...new Set(
    steps.flatMap((step) =>
      step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT && step.event
        ? [step.event]
        : [],
    ),
  ),
]

export const definitionText = (definition: DashboardAutomationDefinition): string =>
  JSON.stringify([definition.trigger, definition.settings, definition.steps])

const problemOf = (
  code: DashboardProblemCode,
  step: string | null,
  field: string,
  message: string,
  blocking: boolean,
): DashboardAutomationProblem => ({ code, step, field, message, blocking })

const missing = (step: string | null, field: string): DashboardAutomationProblem => {
  const name = field.split(DASHBOARD_FIELD_SEPARATOR).pop() ?? field
  return problemOf(
    DASHBOARD_PROBLEM_CODES.MISSING,
    step,
    field,
    dashboardProblemMissing(DASHBOARD_PROBLEM_LABELS[name] ?? DASHBOARD_PROBLEM_FALLBACK_LABEL),
    true,
  )
}

const invalid = (step: string | null, field: string, message: string): DashboardAutomationProblem =>
  problemOf(DASHBOARD_PROBLEM_CODES.INVALID, step, field, message, true)

const leafProblems = (
  leaf: DashboardConditionLeaf,
  step: string | null,
  at: string,
  steps: Map<string, DashboardAutomationStep>,
): DashboardAutomationProblem[] => {
  const found: DashboardAutomationProblem[] = []
  if (DASHBOARD_FIELD_CONDITIONS.includes(leaf.kind)) {
    if (!leaf.field) found.push(missing(step, joined(at, 'field')))
    if (!leaf.operator) found.push(missing(step, joined(at, 'operator')))
    if (leaf.operator && DASHBOARD_VALUE_OPERATORS.includes(leaf.operator) && leaf.value === undefined) {
      found.push(missing(step, joined(at, 'value')))
    }
  }
  if (leaf.kind === DASHBOARD_CONDITION_KINDS.WAITED && !leaf.event) {
    found.push(missing(step, joined(at, 'event')))
  }
  if (leaf.kind === DASHBOARD_CONDITION_KINDS.EVENT && !leaf.event) {
    found.push(missing(step, joined(at, 'event')))
  }
  if (leaf.kind === DASHBOARD_CONDITION_KINDS.AUDIENCE && !leaf.audienceId) {
    found.push(missing(step, joined(at, 'audienceId')))
  }
  if (leaf.kind === DASHBOARD_CONDITION_KINDS.EMAIL) {
    const sender = leaf.step ? steps.get(leaf.step) : undefined
    if (!leaf.step) found.push(missing(step, joined(at, 'step')))
    else if (sender?.kind !== DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL) {
      found.push(invalid(step, joined(at, 'step'), DASHBOARD_PROBLEM_NOT_EMAIL))
    }
    if (!leaf.status) found.push(missing(step, joined(at, 'status')))
  }
  return found
}

const conditionProblems = (
  conditions: DashboardCondition[],
  step: string | null,
  at: string,
  steps: Map<string, DashboardAutomationStep>,
): DashboardAutomationProblem[] =>
  conditions.flatMap((condition, index) => {
    const here = joined(at, DASHBOARD_CONDITIONS_FIELD, index)
    if (condition.kind !== DASHBOARD_CONDITION_KINDS.GROUP) {
      return leafProblems(condition, step, here, steps)
    }
    const inner = condition.conditions ?? []
    if (inner.length === 0) return [missing(step, joined(here, DASHBOARD_CONDITIONS_FIELD))]
    return inner.flatMap((leaf, position) =>
      leafProblems(leaf, step, joined(here, DASHBOARD_CONDITIONS_FIELD, position), steps),
    )
  })

const triggerProblems = (
  trigger: DashboardAutomationTrigger,
  steps: Map<string, DashboardAutomationStep>,
): DashboardAutomationProblem[] => {
  const at = (field: string): string => joined(DASHBOARD_TRIGGER_FIELD, field)
  const found: DashboardAutomationProblem[] = []
  if (trigger.kind === DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT) {
    if (!trigger.event) found.push(missing(null, at('event')))
    const conditions = trigger.conditions ?? []
    const kinds = conditions.flatMap((condition) => [
      condition.kind,
      ...(condition.conditions ?? []).map((leaf) => leaf.kind),
    ])
    if (kinds.some((kind) => !DASHBOARD_TRIGGER_CONDITIONS.includes(kind))) {
      found.push(
        invalid(null, at(DASHBOARD_CONDITIONS_FIELD), DASHBOARD_PROBLEM_TRIGGER_CONDITION),
      )
    }
    found.push(...conditionProblems(conditions, null, DASHBOARD_TRIGGER_FIELD, steps))
  }
  if (trigger.kind === DASHBOARD_AUTOMATION_TRIGGER_KINDS.SCHEDULE) {
    if (!trigger.audienceId) found.push(missing(null, at('audienceId')))
    if (!trigger.every) found.push(missing(null, at('every')))
    if (!trigger.time) found.push(missing(null, at('time')))
    if (trigger.every === DASHBOARD_SCHEDULE_INTERVALS.WEEK && !trigger.days?.length) {
      found.push(missing(null, at('days')))
    }
    if (trigger.every === DASHBOARD_SCHEDULE_INTERVALS.MONTH && !trigger.dayOfMonth) {
      found.push(missing(null, at('dayOfMonth')))
    }
  }
  if (trigger.kind === DASHBOARD_AUTOMATION_TRIGGER_KINDS.DATE) {
    if (!trigger.audienceId) found.push(missing(null, at('audienceId')))
    if (!trigger.property) found.push(missing(null, at('property')))
    if (!trigger.time) found.push(missing(null, at('time')))
  }
  return found
}

const namesTaken = (names: string[]): number[] => {
  const folded = names.map((name) => name.trim().toLowerCase())
  return folded.flatMap((name, index) => (name && folded.indexOf(name) !== index ? [index] : []))
}

const splitProblems = (step: DashboardAutomationStep): DashboardAutomationProblem[] => {
  if (!isShared(step)) {
    return step.percent === undefined ? [missing(step.id, DASHBOARD_PERCENT_FIELD)] : []
  }
  const shares = step.shares ?? []
  const found: DashboardAutomationProblem[] = []
  if (step.percent !== undefined) {
    found.push(invalid(step.id, DASHBOARD_PERCENT_FIELD, DASHBOARD_PROBLEM_SPLIT_BOTH))
  }
  if (shares.length < DASHBOARD_AUTOMATION_SHARES_MIN) {
    found.push(invalid(step.id, DASHBOARD_SHARES_FIELD, DASHBOARD_PROBLEM_SHARES_FEW))
  }
  for (const [index, share] of shares.entries()) {
    if (!share.name.trim()) {
      found.push(missing(step.id, joined(DASHBOARD_SHARES_FIELD, index, DASHBOARD_BRANCH_NAME_FIELD)))
    }
  }
  for (const index of namesTaken(shares.map((share) => share.name))) {
    found.push(
      invalid(
        step.id,
        joined(DASHBOARD_SHARES_FIELD, index, DASHBOARD_BRANCH_NAME_FIELD),
        DASHBOARD_PROBLEM_SHARE_NAME_TAKEN,
      ),
    )
  }
  const total = shares.reduce((sum, share) => sum + share.percent, 0)
  if (shares.length >= DASHBOARD_AUTOMATION_SHARES_MIN && total !== DASHBOARD_PERCENT) {
    found.push(invalid(step.id, DASHBOARD_SHARES_FIELD, DASHBOARD_PROBLEM_SHARES_SUM))
  }
  return found
}

const askProblems = (step: DashboardAutomationStep): DashboardAutomationProblem[] => {
  const found: DashboardAutomationProblem[] = []
  if (!step.prompt) found.push(missing(step.id, 'prompt'))
  if (!step.save) found.push(missing(step.id, DASHBOARD_SAVE_FIELD))
  else if (DASHBOARD_AI_RESERVED_NAMES.includes(step.save)) {
    found.push(invalid(step.id, DASHBOARD_SAVE_FIELD, DASHBOARD_PROBLEM_SAVE_TAKEN))
  }
  const choices = step.choices ?? []
  if (choices.length > 0 && choices.length < DASHBOARD_AUTOMATION_CHOICES_MIN) {
    found.push(invalid(step.id, DASHBOARD_CHOICES_FIELD, DASHBOARD_PROBLEM_CHOICES_FEW))
  }
  for (const [index, choice] of choices.entries()) {
    if (!choice.trim()) {
      found.push(invalid(step.id, joined(DASHBOARD_CHOICES_FIELD, index), DASHBOARD_PROBLEM_CHOICE_BLANK))
    }
  }
  for (const index of namesTaken(choices)) {
    found.push(
      invalid(step.id, joined(DASHBOARD_CHOICES_FIELD, index), DASHBOARD_PROBLEM_CHOICE_TAKEN),
    )
  }
  return found
}

const namesOneAddress = (written: string | undefined): boolean =>
  !written?.trim() || slotsIn(written).length > 0 || holdsOneAddress(written)

const tooLong = (step: DashboardAutomationStep): boolean =>
  step.amount !== undefined &&
  step.unit !== undefined &&
  step.amount * DASHBOARD_DURATION_MS[step.unit] > DASHBOARD_AUTOMATION_WAIT_MAX_MS

const kindProblems = (
  step: DashboardAutomationStep,
  steps: Map<string, DashboardAutomationStep>,
): DashboardAutomationProblem[] => {
  const found: DashboardAutomationProblem[] = []
  const need = (field: string, present: unknown): void => {
    if (present === undefined || present === '' || present === null) found.push(missing(step.id, field))
  }
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL) {
    if (!step.template) {
      need('from', step.from)
      need('subject', step.subject)
      need('html', step.html || step.text)
    }
    if (step.template && step.design) {
      found.push(invalid(step.id, DASHBOARD_DESIGN_STEP_FIELD, DASHBOARD_PROBLEM_DESIGN_TEMPLATE))
    }
    if (!namesOneAddress(step.to)) found.push(invalid(step.id, 'to', DASHBOARD_PROBLEM_ONE_ADDRESS))
    if (!namesOneAddress(step.replyTo)) {
      found.push(invalid(step.id, 'replyTo', DASHBOARD_PROBLEM_ONE_ADDRESS))
    }
  }
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.DELAY) {
    need('amount', step.amount)
    need('unit', step.unit)
  }
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL) {
    if (!step.date) need('time', step.time)
    if (step.date && step.amount !== undefined) need('unit', step.unit)
    if (step.date && step.unit !== undefined) need('amount', step.amount)
  }
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT) {
    need('event', step.event)
    if (step.amount !== undefined) need('unit', step.unit)
    if (step.unit !== undefined) need('amount', step.amount)
    found.push(...conditionProblems(step.conditions ?? [], step.id, '', steps))
  }
  if (tooLong(step)) found.push(invalid(step.id, 'amount', DASHBOARD_PROBLEM_WAIT_LONG))
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION) {
    if (!step.conditions?.length) found.push(missing(step.id, DASHBOARD_CONDITIONS_FIELD))
    found.push(...conditionProblems(step.conditions ?? [], step.id, '', steps))
  }
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.BRANCH) {
    const branches = step.branches ?? []
    if (branches.length < DASHBOARD_AUTOMATION_BRANCHES_MIN) {
      found.push(invalid(step.id, DASHBOARD_BRANCHES_FIELD, DASHBOARD_PROBLEM_BRANCHES_FEW))
    }
    const names = branches.map((branch) => branch.name.trim().toLowerCase())
    for (const [index, branch] of branches.entries()) {
      const at = joined(DASHBOARD_BRANCHES_FIELD, index)
      const name = names[index] ?? ''
      if (!name) found.push(missing(step.id, joined(at, DASHBOARD_BRANCH_NAME_FIELD)))
      else if (names.indexOf(name) !== index) {
        found.push(
          invalid(
            step.id,
            joined(at, DASHBOARD_BRANCH_NAME_FIELD),
            DASHBOARD_PROBLEM_BRANCH_NAME_TAKEN,
          ),
        )
      }
      if (!branch.conditions?.length) found.push(missing(step.id, joined(at, DASHBOARD_CONDITIONS_FIELD)))
      found.push(...conditionProblems(branch.conditions ?? [], step.id, at, steps))
    }
  }
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT) found.push(...splitProblems(step))
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.ASK_AI) found.push(...askProblems(step))
  if (isLoop(step)) {
    need(DASHBOARD_BACK_FIELD, step.back)
    need('times', step.times)
  }
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT) {
    const changes =
      step.firstName !== undefined ||
      step.lastName !== undefined ||
      step.subscription !== undefined ||
      Object.keys(step.properties ?? {}).length > 0
    if (!changes) found.push(missing(step.id, 'properties'))
  }
  if (
    step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.ADD_TO_AUDIENCE ||
    step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.REMOVE_FROM_AUDIENCE
  ) {
    need('audienceId', step.audienceId)
  }
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.WEBHOOK) need('webhookId', step.webhookId)
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EVENT) {
    const name = step.event ?? ''
    need('event', step.event)
    if (DASHBOARD_SYSTEM_EVENT_PREFIXES.some((prefix) => name.startsWith(prefix))) {
      found.push(invalid(step.id, 'event', DASHBOARD_EVENT_RESERVED))
    }
  }
  return found
}

const leadsTo = (
  from: string,
  target: string,
  steps: Map<string, DashboardAutomationStep>,
  stops: (step: DashboardAutomationStep) => boolean,
): boolean => {
  const seen = new Set<string>()
  const queue = [from]
  while (queue.length > 0) {
    const id = queue.pop() ?? ''
    if (id === target) return true
    if (seen.has(id)) continue
    seen.add(id)
    const step = steps.get(id)
    if (step && !stops(step)) {
      queue.push(...forwardPathsOf(step).flatMap(([, next]) => (next ? [next] : [])))
    }
  }
  return false
}

const goesOn = (): boolean => false

const loopFieldOf = (
  start: DashboardAutomationStep,
  steps: Map<string, DashboardAutomationStep>,
): string | null =>
  forwardPathsOf(start).find(([, id]) => id !== null && leadsTo(id, start.id, steps, goesOn))?.[0] ??
  null

const loopProblems = (
  step: DashboardAutomationStep,
  steps: Map<string, DashboardAutomationStep>,
): DashboardAutomationProblem[] => {
  const back = step.back ?? ''
  if (!isLoop(step) || !steps.has(back)) return []
  if (!leadsTo(back, step.id, steps, goesOn)) {
    return [invalid(step.id, DASHBOARD_BACK_FIELD, dashboardProblemLoopAway(back))]
  }
  return leadsTo(back, step.id, steps, waitsHere)
    ? [invalid(step.id, DASHBOARD_BACK_FIELD, DASHBOARD_PROBLEM_LOOP_WAIT)]
    : []
}

const reachedFrom = (
  first: DashboardAutomationStep | undefined,
  steps: Map<string, DashboardAutomationStep>,
): Set<string> => {
  const reached = new Set<string>()
  const queue = first ? [first.id] : []
  while (queue.length > 0) {
    const id = queue.pop() ?? ''
    if (reached.has(id)) continue
    reached.add(id)
    const step = steps.get(id)
    if (step) queue.push(...pathsOf(step).flatMap(([, next]) => (next ? [next] : [])))
  }
  return reached
}

const windowProblems = (settings: DashboardAutomationSettings): DashboardAutomationProblem[] =>
  settings.window && minuteOfDay(settings.window.from) >= minuteOfDay(settings.window.to)
    ? [invalid(null, DASHBOARD_SETTINGS_WINDOW_FIELD, DASHBOARD_PROBLEM_WINDOW)]
    : []

const capProblems = (settings: DashboardAutomationSettings): DashboardAutomationProblem[] => {
  const cap = settings.frequencyCap
  return cap && cap.within * DASHBOARD_DURATION_MS[cap.unit] > DASHBOARD_AUTOMATION_WAIT_MAX_MS
    ? [invalid(null, DASHBOARD_SETTINGS_CAP_FIELD, DASHBOARD_PROBLEM_CAP_LONG)]
    : []
}

export const flowProblems = (
  definition: DashboardAutomationDefinition,
): DashboardAutomationProblem[] => {
  const steps = stepsById(definition.steps)
  const reached = reachedFrom(definition.steps[0], steps)
  return [
    ...triggerProblems(definition.trigger, steps),
    ...windowProblems(definition.settings),
    ...capProblems(definition.settings),
    ...(definition.steps.length === 0
      ? [
          problemOf(
            DASHBOARD_PROBLEM_CODES.EMPTY,
            null,
            DASHBOARD_STEPS_FIELD,
            DASHBOARD_PROBLEM_NO_STEPS,
            true,
          ),
        ]
      : []),
    ...definition.steps.flatMap((step) => {
      const loop = loopFieldOf(step, steps)
      return [
      ...pathsOf(step).flatMap(([field, id]) =>
        id && !steps.has(id)
          ? [
              problemOf(
                DASHBOARD_PROBLEM_CODES.UNKNOWN_STEP,
                step.id,
                field,
                dashboardProblemUnknownStep(id),
                true,
              ),
            ]
          : [],
      ),
      ...kindProblems(step, steps),
      ...loopProblems(step, steps),
      ...(loop === null
        ? []
        : [
            problemOf(
              DASHBOARD_PROBLEM_CODES.LOOP,
              step.id,
              loop,
              dashboardProblemLoop(step.id),
              true,
            ),
          ]),
      ...(reached.has(step.id)
        ? []
        : [
            problemOf(
              DASHBOARD_PROBLEM_CODES.UNREACHABLE,
              step.id,
              'id',
              dashboardProblemUnreachable(step.id),
              false,
            ),
          ]),
      ]
    }),
  ]
}

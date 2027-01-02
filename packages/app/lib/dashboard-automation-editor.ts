import { getLocale } from '@repo/messages/paraglide/runtime'
import {
  DASHBOARD_EDITOR_BRANCH_FACTS,
  DASHBOARD_EDITOR_BRANCH_SLOT_PREFIX,
  DASHBOARD_EDITOR_LOOP_AGAIN,
  DASHBOARD_EDITOR_LOOP_DONE,
  DASHBOARD_EDITOR_CLOCK_LENGTH,
  DASHBOARD_EDITOR_DELETE_TEXT,
  DASHBOARD_EDITOR_EDGE_LOOKS,
  DASHBOARD_EDITOR_EDGE_SEPARATOR,
  DASHBOARD_EDITOR_EMAIL_FACTS,
  DASHBOARD_EDITOR_EMAIL_STATUS_OPTIONS,
  DASHBOARD_EDITOR_EVENT_LEAD,
  DASHBOARD_EDITOR_EVENT_STRIP,
  DASHBOARD_EDITOR_EXIT_TEXT,
  DASHBOARD_EDITOR_FIRST_NAME_WORD,
  DASHBOARD_EDITOR_ID_SEPARATOR,
  DASHBOARD_EDITOR_KEY_LEAD,
  DASHBOARD_EDITOR_KEY_STRIP,
  DASHBOARD_EDITOR_LAST_NAME_WORD,
  DASHBOARD_EDITOR_LAST_REASON,
  DASHBOARD_EDITOR_LINE_ASSIGN,
  DASHBOARD_EDITOR_LINE_BREAK,
  DASHBOARD_EDITOR_LINE_NUMBER,
  DASHBOARD_EDITOR_NAME_LENGTH,
  DASHBOARD_EDITOR_NO_AUDIENCE,
  DASHBOARD_EDITOR_NO_CHANGE,
  DASHBOARD_EDITOR_NO_CONDITION,
  DASHBOARD_EDITOR_NO_SPLIT,
  DASHBOARD_EDITOR_NO_SUBJECT,
  DASHBOARD_EDITOR_NO_TEMPLATE,
  DASHBOARD_EDITOR_NO_TIME,
  DASHBOARD_EDITOR_NO_WEBHOOK,
  DASHBOARD_EDITOR_OPERATOR_WORDS,
  DASHBOARD_EDITOR_SLOTS,
  DASHBOARD_EDITOR_STEP_DEFAULTS,
  DASHBOARD_EDITOR_STEP_FACTS,
  DASHBOARD_EDITOR_SUBSCRIBE_TEXT,
  DASHBOARD_EDITOR_TRIGGER_DEFAULTS,
  DASHBOARD_EDITOR_TRIGGER_ID,
  DASHBOARD_EDITOR_UNSUBSCRIBE_TEXT,
} from '@/constants/dashboard-automation-editor'
import {
  DASHBOARD_EDITOR_AI_UNSET_TEXT,
  DASHBOARD_EDITOR_BACK_REASON,
  DASHBOARD_EDITOR_FACT_LABELS,
  DASHBOARD_EDITOR_FULL_REASON,
  DASHBOARD_EDITOR_LOOP_UNSET_TEXT,
  DASHBOARD_EDITOR_NO_END_REASON,
  DASHBOARD_EDITOR_OTHERWISE,
  DASHBOARD_EDITOR_SOME_AUDIENCE,
  DASHBOARD_EDITOR_SOME_EMAIL,
  DASHBOARD_EDITOR_SOME_EVENT,
  DASHBOARD_EDITOR_SUBSCRIBED_TEXT,
  editorAiText,
  editorAndMore,
  editorAudienceConditionText,
  editorBranchName,
  editorContactConditionText,
  editorDateAt,
  editorDateOffset,
  editorDifferentIn,
  editorEmailConditionText,
  editorEventConditionText,
  editorEventWithin,
  editorGroupLabel,
  editorLoopText,
  editorMissingIn,
  editorNotText,
  editorPathsText,
  editorProblemsText,
  editorSetText,
  editorShareText,
  editorTemplateText,
  editorTimeOnDays,
  editorWaitedConditionText,
} from '@/constants/dashboard-automation-editor-copy'
import {
  DASHBOARD_LIST_JOINER,
  DASHBOARD_STEP_KIND_LABELS,
  DASHBOARD_TRIGGER_NO_EVENT,
  DASHBOARD_WEEKDAY_SHORT,
} from '@/constants/dashboard-automation-text'
import { automationDurationText } from '@/lib/dashboard-automation-text'
import type {
  DashboardEditorAnchor,
  DashboardEditorChanges,
  DashboardEditorMark,
  DashboardEditorNames,
} from '@/types/interfaces/dashboard-automation-editor'
import type {
  DashboardApiAutomationProblem,
  DashboardApiAutomationStep,
  DashboardApiAutomationTrigger,
  DashboardApiCondition,
  DashboardApiStepStats,
} from '@/types/types/dashboard-api'
import type {
  DashboardEditorBranchSlot,
  DashboardEditorLineValue,
  DashboardEditorPath,
  DashboardEditorSlot,
  DashboardEditorValues,
} from '@/types/types/dashboard-automation-editor'
import {
  DASHBOARD_AI_MODELS,
  DASHBOARD_AUTOMATION_STEPS_MAX,
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_CLOCK_TIME,
  DASHBOARD_CONDITION_EMAIL_STATUSES,
  DASHBOARD_CONDITION_KINDS,
  DASHBOARD_CONDITION_OPERATORS,
  DASHBOARD_DURATION_UNITS,
  DASHBOARD_FALSE_TEXT,
  DASHBOARD_FIELD_CONDITIONS,
  DASHBOARD_LAST_STEPS,
  DASHBOARD_PERCENT,
  DASHBOARD_PROPERTY_KEY,
  DASHBOARD_SCHEDULE_INTERVALS,
  DASHBOARD_TRIGGER_FIELD,
  DASHBOARD_TRUE_TEXT,
  DASHBOARD_TWO_WAY_STEPS,
  DASHBOARD_VALUE_OPERATORS,
} from '@repo/api/constants/dashboard-automations'
import { DASHBOARD_CONTACT_STATUSES } from '@repo/api/constants/dashboard-sets'
import type {
  DashboardAutomationStepKind,
  DashboardConditionKind,
  DashboardStepCounter,
} from '@repo/api/types/types/dashboard-automations'
import { FLOW_EDGE_TONES, FLOW_NODE_MARKS } from '@repo/ui/constants/flow'
import { stableJson } from '@repo/ui/lib/stable-json'
import type { FlowAddEdgeData } from '@repo/ui/types/interfaces/flow'
import type { PropertyListItem } from '@repo/ui/types/interfaces/shell'
import type { DesignSystemOption } from '@/types/interfaces/design-system'

export const editorIsTwoWay = (kind: DashboardAutomationStepKind): boolean =>
  DASHBOARD_TWO_WAY_STEPS.includes(kind)

export const editorIsLast = (kind: DashboardAutomationStepKind): boolean =>
  DASHBOARD_LAST_STEPS.includes(kind)

export const editorIsBranch = (kind: DashboardAutomationStepKind): boolean =>
  kind === DASHBOARD_AUTOMATION_STEP_KINDS.BRANCH

export const editorForks = (kind: DashboardAutomationStepKind): boolean =>
  editorIsTwoWay(kind) || editorIsBranch(kind)

export const editorIsLoop = (kind: DashboardAutomationStepKind): boolean =>
  kind === DASHBOARD_AUTOMATION_STEP_KINDS.LOOP

export const editorIsShared = (step: DashboardApiAutomationStep): boolean =>
  step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT && step.shares !== undefined

const editorIsMany = (step: DashboardApiAutomationStep): boolean =>
  editorIsBranch(step.kind) || editorIsShared(step)

export const editorBranchSlot = (index: number): DashboardEditorBranchSlot => `branch:${index}`

export const editorBranchIndex = (slot: DashboardEditorSlot | undefined): number | null => {
  if (!slot?.startsWith(DASHBOARD_EDITOR_BRANCH_SLOT_PREFIX)) return null
  const index = Number(slot.slice(DASHBOARD_EDITOR_BRANCH_SLOT_PREFIX.length))
  return Number.isInteger(index) ? index : null
}

export const editorPathsOf = (step: DashboardApiAutomationStep): DashboardEditorPath[] => {
  if (editorIsShared(step)) {
    return (step.shares ?? []).map(
      (share, index): DashboardEditorPath => [editorBranchSlot(index), share.to ?? null],
    )
  }
  if (editorIsLoop(step.kind)) {
    return [
      [DASHBOARD_EDITOR_SLOTS.NEXT, step.next ?? null],
      [DASHBOARD_EDITOR_SLOTS.BACK, step.back ?? null],
    ]
  }
  if (editorIsBranch(step.kind)) {
    return [
      ...(step.branches ?? []).map(
        (branch, index): DashboardEditorPath => [editorBranchSlot(index), branch.to ?? null],
      ),
      [DASHBOARD_EDITOR_SLOTS.NO, step.no ?? null],
    ]
  }
  return editorIsTwoWay(step.kind)
    ? [
        [DASHBOARD_EDITOR_SLOTS.YES, step.yes ?? null],
        [DASHBOARD_EDITOR_SLOTS.NO, step.no ?? null],
      ]
    : [[DASHBOARD_EDITOR_SLOTS.NEXT, step.next ?? null]]
}

export const editorPointed = (
  step: DashboardApiAutomationStep,
  slot: DashboardEditorSlot,
  to: string | null,
): DashboardApiAutomationStep => {
  const index = editorBranchIndex(slot)
  if (index !== null && editorIsShared(step)) {
    return {
      ...step,
      shares: (step.shares ?? []).map((share, position) =>
        position === index ? { ...share, to } : share,
      ),
    }
  }
  if (index !== null) {
    return {
      ...step,
      branches: (step.branches ?? []).map((branch, position) =>
        position === index ? { ...branch, to } : branch,
      ),
    }
  }
  if (slot === DASHBOARD_EDITOR_SLOTS.BACK) return editorPatched(step, { back: to ?? undefined })
  if (slot === DASHBOARD_EDITOR_SLOTS.YES) return { ...step, yes: to }
  if (slot === DASHBOARD_EDITOR_SLOTS.NO) return { ...step, no: to }
  return slot === DASHBOARD_EDITOR_SLOTS.NEXT ? { ...step, next: to } : step
}

export const editorStepTitle = (step: DashboardApiAutomationStep): string =>
  step.name || DASHBOARD_STEP_KIND_LABELS[step.kind]?.()

export const editorEdgeId = (from: string, slot: DashboardEditorSlot): string =>
  [from, slot].join(DASHBOARD_EDITOR_EDGE_SEPARATOR)

export const editorPatched = <Value extends object>(
  value: Value,
  patch: DashboardEditorValues,
): Value =>
  Object.fromEntries(
    Object.entries({ ...value, ...patch }).filter(([, held]) => held !== undefined),
  ) as Value

const stepsById = (
  steps: DashboardApiAutomationStep[],
): Map<string, DashboardApiAutomationStep> => new Map(steps.map((step) => [step.id, step]))

const targetsOf = (step: DashboardApiAutomationStep): string[] =>
  editorPathsOf(step).flatMap(([, to]) => (to ? [to] : []))

const reachedFrom = (
  byId: Map<string, DashboardApiAutomationStep>,
  starts: string[],
  cut: string | null,
): Set<string> => {
  const reached = new Set<string>()
  const queue = [...starts]
  while (queue.length > 0) {
    const id = queue.pop() ?? ''
    const step = byId.get(id)
    if (!step || reached.has(id) || id === cut) continue
    reached.add(id)
    queue.push(...targetsOf(step))
  }
  return reached
}

export const editorNewId = (
  steps: DashboardApiAutomationStep[],
  kind: DashboardAutomationStepKind,
): string => {
  const taken = new Set(steps.map((step) => step.id))
  let count = 1
  while (taken.has([kind, count].join(DASHBOARD_EDITOR_ID_SEPARATOR))) count += 1
  return [kind, count].join(DASHBOARD_EDITOR_ID_SEPARATOR)
}

export const editorNewStep = (
  steps: DashboardApiAutomationStep[],
  kind: DashboardAutomationStepKind,
): DashboardApiAutomationStep => {
  const sender = steps.findLast(
    (step) => step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL && step.from,
  )
  return {
    id: editorNewId(steps, kind),
    kind,
    ...DASHBOARD_EDITOR_STEP_DEFAULTS()[kind],
    ...(kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL && sender?.from
      ? { from: sender.from }
      : {}),
  }
}

export const editorBlocked = (
  steps: DashboardApiAutomationStep[],
  kind: DashboardAutomationStepKind,
  anchor: DashboardEditorAnchor | null,
): string | null => {
  if (steps.length >= DASHBOARD_AUTOMATION_STEPS_MAX) return DASHBOARD_EDITOR_FULL_REASON()
  if (!anchor) return DASHBOARD_EDITOR_NO_END_REASON()
  if (anchor.slot === DASHBOARD_EDITOR_SLOTS.BACK) return DASHBOARD_EDITOR_BACK_REASON()
  return editorIsLast(kind) && anchor.to !== null ? DASHBOARD_EDITOR_LAST_REASON() : null
}

export const editorInserted = (
  steps: DashboardApiAutomationStep[],
  anchor: DashboardEditorAnchor,
  fresh: DashboardApiAutomationStep,
): DashboardApiAutomationStep[] => {
  const fitted: DashboardApiAutomationStep = editorIsTwoWay(fresh.kind)
    ? { ...fresh, yes: anchor.to, no: null }
    : { ...fresh, next: editorIsLast(fresh.kind) ? null : anchor.to }
  const placed = editorIsBranch(fresh.kind)
    ? editorPointed({ ...fresh, no: null }, editorBranchSlot(0), anchor.to)
    : fitted
  if (anchor.from === DASHBOARD_EDITOR_TRIGGER_ID) return [placed, ...steps]
  return steps.flatMap((step) =>
    step.id === anchor.from ? [editorPointed(step, anchor.slot, placed.id), placed] : [step],
  )
}

const stepAnchor = (step: DashboardApiAutomationStep): DashboardEditorAnchor => {
  const twoWay = editorIsTwoWay(step.kind) && !editorIsShared(step)
  if (editorIsMany(step)) {
    const paths = editorPathsOf(step)
    const [slot, to] = paths.find(([, target]) => target === null) ??
      paths[0] ?? [DASHBOARD_EDITOR_SLOTS.NO, null]
    return { from: step.id, slot, to }
  }
  return {
    from: step.id,
    slot: twoWay ? DASHBOARD_EDITOR_SLOTS.YES : DASHBOARD_EDITOR_SLOTS.NEXT,
    to: (twoWay ? step.yes : step.next) ?? null,
  }
}

const openEnd = (steps: DashboardApiAutomationStep[]): DashboardEditorAnchor | null =>
  steps
    .filter((step) => !editorIsLast(step.kind))
    .flatMap((step) =>
      editorPathsOf(step).flatMap(([slot, to]) =>
        to === null && slot !== DASHBOARD_EDITOR_SLOTS.BACK ? [{ from: step.id, slot, to }] : [],
      ),
    )[0] ?? null

const leadsTo = (
  byId: Map<string, DashboardApiAutomationStep>,
  from: string,
  target: string,
): boolean => {
  const seen = new Set<string>()
  const queue = [from]
  while (queue.length > 0) {
    const id = queue.pop() ?? ''
    if (id === target) return true
    const step = byId.get(id)
    if (!step || seen.has(id)) continue
    seen.add(id)
    queue.push(
      ...editorPathsOf(step).flatMap(([slot, to]) =>
        to && slot !== DASHBOARD_EDITOR_SLOTS.BACK ? [to] : [],
      ),
    )
  }
  return false
}

export const editorLoopTargets = (
  steps: DashboardApiAutomationStep[],
  loopId: string,
): DesignSystemOption[] => {
  const byId = stepsById(steps)
  return steps
    .filter((step) => step.id !== loopId && leadsTo(byId, step.id, loopId))
    .map((step) => ({
      value: step.id,
      label: editorStepTitle(step),
      description: DASHBOARD_STEP_KIND_LABELS[step.kind]?.(),
    }))
}

export const editorPickAnchor = (
  steps: DashboardApiAutomationStep[],
  selection: string | null,
  kind: DashboardAutomationStepKind,
): DashboardEditorAnchor | null => {
  const byId = stepsById(steps)
  const entry: DashboardEditorAnchor = {
    from: DASHBOARD_EDITOR_TRIGGER_ID,
    slot: DASHBOARD_EDITOR_SLOTS.ENTRY,
    to: steps[0]?.id ?? null,
  }
  if (selection === DASHBOARD_EDITOR_TRIGGER_ID) return entry
  const picked = selection ? byId.get(selection) : undefined
  if (picked && !editorIsLast(picked.kind)) return stepAnchor(picked)
  const seen = new Set<string>()
  let anchor = entry
  while (anchor.to !== null) {
    const step = byId.get(anchor.to)
    if (!step || seen.has(step.id) || editorIsLast(step.kind)) break
    seen.add(step.id)
    anchor = stepAnchor(step)
  }
  return anchor.to === null || !editorIsLast(kind) ? anchor : openEnd(steps)
}

export const editorRemovalOf = (steps: DashboardApiAutomationStep[], id: string): string[] => {
  const byId = stepsById(steps)
  const step = byId.get(id)
  if (!step) return []
  if (!editorForks(step.kind)) return [id]
  const pointed = new Set(steps.flatMap(targetsOf))
  const starts = steps
    .filter((each, position) => position === 0 || !pointed.has(each.id))
    .map((each) => each.id)
  const kept = reachedFrom(byId, starts, id)
  return [...reachedFrom(byId, [id], null)].filter((each) => each === id || !kept.has(each))
}

export const editorRemoved = (
  steps: DashboardApiAutomationStep[],
  id: string,
): DashboardApiAutomationStep[] => {
  const target = steps.find((step) => step.id === id)
  if (!target) return steps
  const gone = new Set(editorRemovalOf(steps, id))
  const heir = editorForks(target.kind) ? null : (target.next ?? null)
  const relinked = (to: string | null | undefined, self: string): string | null => {
    if (!to) return null
    if (to === id) return heir === self ? null : heir
    return gone.has(to) ? null : to
  }
  const kept = steps
    .filter((step) => !gone.has(step.id))
    .map((step) =>
      editorPathsOf(step).reduce(
        (held, [slot, to]) => editorPointed(held, slot, relinked(to, step.id)),
        step,
      ),
    )
  const first = steps[0]?.id === id && heir ? kept.find((step) => step.id === heir) : undefined
  return first ? [first, ...kept.filter((step) => step.id !== first.id)] : kept
}

export const editorReplaced = (
  steps: DashboardApiAutomationStep[],
  next: DashboardApiAutomationStep,
): DashboardApiAutomationStep[] => steps.map((step) => (step.id === next.id ? next : step))

export const editorStepPatched = (
  step: DashboardApiAutomationStep,
  patch: DashboardEditorValues,
): DashboardApiAutomationStep => {
  const next = editorPatched(step, patch)
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EVENT && 'data' in patch) {
    const data = Object.fromEntries(
      Object.entries(next.data ?? {}).filter(([, value]) => value !== null),
    )
    return editorPatched(next, { data: Object.keys(data).length > 0 ? data : undefined })
  }
  const dated = step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_UNTIL
  if (dated && !next.date?.trim()) {
    return editorPatched(next, {
      date: undefined,
      amount: undefined,
      unit: undefined,
      before: undefined,
    })
  }
  if (step.kind !== DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT && !dated) return next
  if (('unit' in patch && next.unit === undefined) || ('amount' in patch && next.amount === undefined)) {
    return editorPatched(next, {
      amount: undefined,
      unit: undefined,
      ...(dated ? { before: undefined } : {}),
    })
  }
  return next.amount !== undefined && next.unit === undefined
    ? { ...next, unit: DASHBOARD_DURATION_UNITS.DAYS }
    : next
}

export const editorTriggerPatched = (
  trigger: DashboardApiAutomationTrigger,
  patch: DashboardEditorValues,
): DashboardApiAutomationTrigger => {
  const next = editorPatched(trigger, patch)
  if (next.kind !== trigger.kind) {
    return {
      kind: next.kind,
      ...(trigger.audienceId ? { audienceId: trigger.audienceId } : {}),
      ...DASHBOARD_EDITOR_TRIGGER_DEFAULTS[next.kind],
    }
  }
  const { days, dayOfMonth, ...rest } = next
  return {
    ...rest,
    ...(next.every === DASHBOARD_SCHEDULE_INTERVALS.WEEK && days ? { days } : {}),
    ...(next.every === DASHBOARD_SCHEDULE_INTERVALS.MONTH && dayOfMonth ? { dayOfMonth } : {}),
  }
}

export const editorConditionOf = (kind: DashboardConditionKind): DashboardApiCondition => {
  if (DASHBOARD_FIELD_CONDITIONS.includes(kind)) {
    return { kind, operator: DASHBOARD_CONDITION_OPERATORS.EQUALS }
  }
  return kind === DASHBOARD_CONDITION_KINDS.EMAIL
    ? { kind, status: DASHBOARD_CONDITION_EMAIL_STATUSES.OPENED }
    : { kind }
}

export const editorNeedsValue = (condition: DashboardApiCondition): boolean =>
  condition.operator !== undefined && DASHBOARD_VALUE_OPERATORS.includes(condition.operator)

export const editorEdgeData = (
  step: DashboardApiAutomationStep | undefined,
  slot: DashboardEditorSlot | undefined,
): FlowAddEdgeData => {
  if (step && editorIsShared(step)) {
    const share = step.shares?.[editorBranchIndex(slot) ?? -1]
    return {
      label: share ? editorShareText(share.name, share.percent) : '',
      tone: FLOW_EDGE_TONES.NEUTRAL,
    }
  }
  if (step && editorIsLoop(step.kind)) {
    const back = slot === DASHBOARD_EDITOR_SLOTS.BACK
    return {
      label: back ? DASHBOARD_EDITOR_LOOP_AGAIN() : DASHBOARD_EDITOR_LOOP_DONE(),
      tone: FLOW_EDGE_TONES.NEUTRAL,
      locked: back,
    }
  }
  if (step && editorIsBranch(step.kind)) {
    const index = editorBranchIndex(slot)
    return {
      label:
        index === null
          ? DASHBOARD_EDITOR_OTHERWISE()
          : step.branches?.[index]?.name || editorBranchName(index + 1),
      tone: FLOW_EDGE_TONES.NEUTRAL,
    }
  }
  const look = step ? DASHBOARD_EDITOR_EDGE_LOOKS()[step.kind] : undefined
  if (!step || !look) return { tone: FLOW_EDGE_TONES.NEUTRAL }
  const yes = slot === DASHBOARD_EDITOR_SLOTS.YES
  const share = yes ? step.percent : DASHBOARD_PERCENT - (step.percent ?? 0)
  const shown =
    step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SPLIT && step.percent !== undefined
      ? ` ${share}%`
      : ''
  return {
    label: `${yes ? look.yes : look.no}${shown}`,
    tone: yes ? look.yesTone : look.noTone,
  }
}

const comparedText = (condition: DashboardApiCondition): string =>
  [
    condition.field ?? '',
    condition.operator ? DASHBOARD_EDITOR_OPERATOR_WORDS[condition.operator]?.() : '',
    editorNeedsValue(condition) ? String(condition.value ?? '') : '',
  ]
    .filter((part) => part !== '')
    .join(' ')

const plainConditionText = (
  condition: DashboardApiCondition,
  names: DashboardEditorNames,
): string => {
  if (condition.kind === DASHBOARD_CONDITION_KINDS.DATA) return comparedText(condition)
  if (condition.kind === DASHBOARD_CONDITION_KINDS.WAITED) {
    return editorWaitedConditionText(condition.event ?? '', comparedText(condition))
  }
  if (condition.kind === DASHBOARD_CONDITION_KINDS.CONTACT) {
    return editorContactConditionText(comparedText(condition))
  }
  if (condition.kind === DASHBOARD_CONDITION_KINDS.EMAIL) {
    const happened = DASHBOARD_EDITOR_EMAIL_STATUS_OPTIONS().find(
      (option) => option.value === condition.status,
    )
    return editorEmailConditionText(
      names.steps[condition.step ?? ''] ?? DASHBOARD_EDITOR_SOME_EMAIL(),
      happened?.label.toLowerCase() ?? '',
    )
  }
  if (condition.kind === DASHBOARD_CONDITION_KINDS.EVENT) {
    return editorEventConditionText(
      condition.event ?? DASHBOARD_EDITOR_SOME_EVENT,
      condition.withinDays,
    )
  }
  if (condition.kind === DASHBOARD_CONDITION_KINDS.AUDIENCE) {
    return editorAudienceConditionText(
      names.audiences[condition.audienceId ?? ''] ?? DASHBOARD_EDITOR_SOME_AUDIENCE(),
    )
  }
  if (condition.kind === DASHBOARD_CONDITION_KINDS.SUBSCRIBED) {
    return DASHBOARD_EDITOR_SUBSCRIBED_TEXT()
  }
  return editorGroupLabel(condition.conditions?.length ?? 0)
}

export const editorConditionText = (
  condition: DashboardApiCondition,
  names: DashboardEditorNames,
): string => {
  const text = plainConditionText(condition, names)
  return condition.not ? editorNotText(text) : text
}

const contactChangeText = (step: DashboardApiAutomationStep): string => {
  const set = [
    ...(step.firstName === undefined ? [] : [DASHBOARD_EDITOR_FIRST_NAME_WORD()]),
    ...(step.lastName === undefined ? [] : [DASHBOARD_EDITOR_LAST_NAME_WORD()]),
    ...Object.keys(step.properties ?? {}),
  ]
  const parts = [
    ...(step.subscription === DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED
      ? [DASHBOARD_EDITOR_UNSUBSCRIBE_TEXT()]
      : []),
    ...(step.subscription === DASHBOARD_CONTACT_STATUSES.SUBSCRIBED
      ? [DASHBOARD_EDITOR_SUBSCRIBE_TEXT()]
      : []),
    ...(set.length > 0 ? [editorSetText(set.join(DASHBOARD_LIST_JOINER))] : []),
  ]
  return parts.length > 0 ? parts.join(DASHBOARD_LIST_JOINER) : DASHBOARD_EDITOR_NO_CHANGE()
}

export const automationStepText = (
  step: DashboardApiAutomationStep,
  names: DashboardEditorNames,
): string => {
  const kinds = DASHBOARD_AUTOMATION_STEP_KINDS
  if (step.kind === kinds.SEND_EMAIL) {
    if (step.template === undefined) return step.subject || DASHBOARD_EDITOR_NO_SUBJECT()
    return step.template
      ? editorTemplateText(names.templates[step.template] ?? step.template)
      : DASHBOARD_EDITOR_NO_TEMPLATE()
  }
  if (step.kind === kinds.DELAY) return automationDurationText(step.amount, step.unit)
  if (step.kind === kinds.WAIT_UNTIL && step.date) {
    return step.amount !== undefined && step.unit !== undefined
      ? editorDateOffset(
          automationDurationText(step.amount, step.unit),
          step.before === true,
          step.date,
        )
      : editorDateAt(step.date)
  }
  if (step.kind === kinds.WAIT_UNTIL) {
    const days = (step.days ?? []).map((day) => DASHBOARD_WEEKDAY_SHORT[day]?.())
    if (!step.time) return DASHBOARD_EDITOR_NO_TIME()
    return days.length > 0
      ? editorTimeOnDays(step.time, days.join(DASHBOARD_LIST_JOINER))
      : step.time
  }
  if (step.kind === kinds.WAIT_FOR_EVENT) {
    if (!step.event) return DASHBOARD_TRIGGER_NO_EVENT
    return step.amount !== undefined && step.unit !== undefined
      ? editorEventWithin(step.event, automationDurationText(step.amount, step.unit))
      : step.event
  }
  if (step.kind === kinds.BRANCH) return editorPathsText((step.branches ?? []).length)
  if (step.kind === kinds.CONDITION) {
    const [first, ...rest] = step.conditions ?? []
    if (!first) return DASHBOARD_EDITOR_NO_CONDITION()
    const text = editorConditionText(first, names)
    return rest.length > 0 ? editorAndMore(text, rest.length) : text
  }
  if (step.kind === kinds.SPLIT && step.shares) {
    return step.shares
      .map((share) => editorShareText(share.name, share.percent))
      .join(DASHBOARD_LIST_JOINER)
  }
  if (step.kind === kinds.SPLIT) {
    return step.percent === undefined
      ? DASHBOARD_EDITOR_NO_SPLIT()
      : `${step.percent}% / ${DASHBOARD_PERCENT - step.percent}%`
  }
  if (step.kind === kinds.ASK_AI) {
    return step.prompt && step.save
      ? editorAiText(step.save, step.choices?.length ?? 0, step.model === DASHBOARD_AI_MODELS.FAST)
      : DASHBOARD_EDITOR_AI_UNSET_TEXT()
  }
  if (step.kind === kinds.LOOP) {
    return step.back
      ? editorLoopText(names.steps[step.back] ?? step.back, step.times ?? 0)
      : DASHBOARD_EDITOR_LOOP_UNSET_TEXT()
  }
  if (step.kind === kinds.UPDATE_CONTACT) return contactChangeText(step)
  if (step.kind === kinds.DELETE_CONTACT) return DASHBOARD_EDITOR_DELETE_TEXT()
  if (step.kind === kinds.ADD_TO_AUDIENCE || step.kind === kinds.REMOVE_FROM_AUDIENCE) {
    return step.audienceId
      ? (names.audiences[step.audienceId] ?? step.audienceId)
      : DASHBOARD_EDITOR_NO_AUDIENCE()
  }
  if (step.kind === kinds.WEBHOOK) {
    return step.webhookId
      ? (names.webhooks[step.webhookId] ?? step.webhookId)
      : DASHBOARD_EDITOR_NO_WEBHOOK()
  }
  if (step.kind === kinds.SEND_EVENT) return step.event || DASHBOARD_TRIGGER_NO_EVENT
  return DASHBOARD_EDITOR_EXIT_TEXT()
}

export const editorProblemsOf = (
  problems: DashboardApiAutomationProblem[],
  selection: string,
): DashboardApiAutomationProblem[] =>
  selection === DASHBOARD_EDITOR_TRIGGER_ID
    ? problems.filter(
        (problem) => problem.step === null && problem.field.startsWith(DASHBOARD_TRIGGER_FIELD),
      )
    : problems.filter((problem) => problem.step === selection)

export const editorGeneralProblems = (
  problems: DashboardApiAutomationProblem[],
): DashboardApiAutomationProblem[] =>
  problems.filter(
    (problem) => problem.step === null && !problem.field.startsWith(DASHBOARD_TRIGGER_FIELD),
  )

export const editorChangesOf = (
  before: DashboardApiAutomationStep[],
  beforeTrigger: DashboardApiAutomationTrigger | null,
  after: DashboardApiAutomationStep[],
  afterTrigger: DashboardApiAutomationTrigger | null,
): DashboardEditorChanges => {
  const old = new Map(before.map((step) => [step.id, step]))
  const now = new Set(after.map((step) => step.id))
  return {
    added: after.filter((step) => !old.has(step.id)),
    changed: after.filter((step) => {
      const held = old.get(step.id)
      return held !== undefined && stableJson(held) !== stableJson(step)
    }),
    removed: before.filter((step) => !now.has(step.id)),
    trigger:
      beforeTrigger !== null &&
      afterTrigger !== null &&
      stableJson(beforeTrigger) !== stableJson(afterTrigger),
  }
}

export const editorChangeMarksOf = (
  changes: DashboardEditorChanges,
  where: string,
): Record<string, DashboardEditorMark> =>
  Object.fromEntries([
    ...changes.changed.map((step) => [
      step.id,
      { mark: FLOW_NODE_MARKS.WARNING, label: editorDifferentIn(where) },
    ]),
    ...changes.removed.map((step) => [
      step.id,
      { mark: FLOW_NODE_MARKS.WARNING, label: editorMissingIn(where) },
    ]),
  ])

export const editorMarkOf = (problems: DashboardApiAutomationProblem[]): DashboardEditorMark => {
  const blocking = problems.filter((problem) => problem.blocking)
  const [first] = [...blocking, ...problems.filter((problem) => !problem.blocking)]
  if (!first) return { mark: FLOW_NODE_MARKS.NONE, label: '' }
  const rest = problems.length - 1
  return {
    mark: blocking.length > 0 ? FLOW_NODE_MARKS.PROBLEM : FLOW_NODE_MARKS.WARNING,
    label: rest > 0 ? editorProblemsText(first.message, rest) : first.message,
  }
}

const factsShown = (step: DashboardApiAutomationStep): readonly DashboardStepCounter[] => {
  if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL) return DASHBOARD_EDITOR_EMAIL_FACTS
  if (editorIsShared(step)) return DASHBOARD_EDITOR_STEP_FACTS
  return editorIsTwoWay(step.kind) || editorIsLoop(step.kind)
    ? DASHBOARD_EDITOR_BRANCH_FACTS
    : DASHBOARD_EDITOR_STEP_FACTS
}

export const editorStepFacts = (
  step: DashboardApiAutomationStep,
  stats: DashboardApiStepStats[],
): PropertyListItem[] => {
  const counts = stats.find((entry) => entry.id === step.id)
  if (!counts || counts.entered === 0) return []
  const look = DASHBOARD_EDITOR_EDGE_LOOKS()[step.kind]
  const labels: Record<DashboardStepCounter, string> = {
    ...DASHBOARD_EDITOR_FACT_LABELS(),
    ...(look ? { yes: look.yes, no: look.no } : {}),
  }
  return factsShown(step).map((counter) => ({
    id: counter,
    label: labels[counter],
    value: counts[counter].toLocaleString(getLocale()),
    counted: true,
  }))
}

export const editorEventName = (raw: string): string =>
  raw
    .replace(DASHBOARD_EDITOR_EVENT_STRIP, '')
    .replace(DASHBOARD_EDITOR_EVENT_LEAD, '')
    .slice(0, DASHBOARD_EDITOR_NAME_LENGTH)

export const editorKeyName = (raw: string): string =>
  raw
    .replace(DASHBOARD_EDITOR_KEY_STRIP, '')
    .replace(DASHBOARD_EDITOR_KEY_LEAD, '')
    .slice(0, DASHBOARD_EDITOR_NAME_LENGTH)

export const editorNumber = (raw: string, min: number, max: number): number | undefined => {
  const parsed = Number.parseInt(raw, 10)
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : undefined
}

export const editorClock = (raw: string): string | undefined => {
  const clock = raw.slice(0, DASHBOARD_EDITOR_CLOCK_LENGTH)
  return DASHBOARD_CLOCK_TIME.test(clock) ? clock : undefined
}

export const editorLinesText = (
  record: Record<string, unknown> | undefined,
  seeds: readonly string[],
): string => {
  const held = record ?? {}
  return [
    ...Object.entries(held).map(([name, value]) => [name, value === null ? '' : String(value)]),
    ...seeds.filter((name) => !(name in held)).map((name) => [name, '']),
  ]
    .map((line) => line.join(DASHBOARD_EDITOR_LINE_ASSIGN))
    .join(DASHBOARD_EDITOR_LINE_BREAK)
}

const typedLineValue = (raw: string): DashboardEditorLineValue => {
  if (raw === '') return null
  if (raw === DASHBOARD_TRUE_TEXT) return true
  if (raw === DASHBOARD_FALSE_TEXT) return false
  return DASHBOARD_EDITOR_LINE_NUMBER.test(raw) ? Number(raw) : raw
}

export const editorLinesRecord = (
  text: string,
  typed: boolean,
  limit: number,
): Record<string, DashboardEditorLineValue> =>
  Object.fromEntries(
    text.split(DASHBOARD_EDITOR_LINE_BREAK).flatMap((line) => {
      const at = line.indexOf(DASHBOARD_EDITOR_LINE_ASSIGN)
      const name = at < 0 ? '' : line.slice(0, at).trim()
      if (!DASHBOARD_PROPERTY_KEY.test(name)) return []
      const raw = line
        .slice(at + 1)
        .trim()
        .slice(0, limit)
      if (!typed && raw === '') return []
      return [[name, typed ? typedLineValue(raw) : raw]]
    }),
  )

export const editorDataOf = (text: string): Record<string, unknown> | null => {
  if (!text.trim()) return {}
  try {
    const parsed: unknown = JSON.parse(text)
    return typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}

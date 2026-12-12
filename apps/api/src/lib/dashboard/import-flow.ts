import { DASHBOARD_TEXT_MAX, DASHBOARD_NAME_MAX } from '#api/constants/dashboard'
import {
  DASHBOARD_AUTOMATION_CONDITIONS_MAX,
  DASHBOARD_AUTOMATION_SETTINGS,
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_AUTOMATION_TRIGGER,
  DASHBOARD_AUTOMATION_TRIGGER_KINDS,
  DASHBOARD_AUTOMATION_WAIT_MAX_MS,
  DASHBOARD_CONDITION_KINDS,
  DASHBOARD_CONDITION_MATCHES,
  DASHBOARD_CONDITION_OPERATORS,
  DASHBOARD_DATA_PATH_SEPARATOR,
  DASHBOARD_DURATION_MS,
  DASHBOARD_EVENT_NAME,
  DASHBOARD_PROBLEM_CODES,
  DASHBOARD_PROPERTY_KEY,
  DASHBOARD_PROPERTY_VALUE_MAX,
  DASHBOARD_SYSTEM_EVENT_PREFIXES,
  DASHBOARD_VALUE_OPERATORS,
} from '#api/constants/dashboard-automations'
import { DASHBOARD_FIRST_NAME_KEY, DASHBOARD_LAST_NAME_KEY } from '#api/constants/dashboard-broadcasts'
import { DASHBOARD_VARIABLE_MAX } from '#api/constants/dashboard-emails'
import {
  DASHBOARD_IMPORT_CONTACT_FIELDS,
  DASHBOARD_IMPORT_FIXED_SLOTS,
  DASHBOARD_IMPORT_FLOW_AFTER_DELETE,
  DASHBOARD_IMPORT_FLOW_CIRCLE,
  DASHBOARD_IMPORT_FLOW_DEEP,
  DASHBOARD_IMPORT_FLOW_EMPTY_GROUP,
  DASHBOARD_IMPORT_FLOW_MANY_RULES,
  DASHBOARD_IMPORT_FLOW_NO_DURATION,
  DASHBOARD_IMPORT_FLOW_NO_EVENT,
  DASHBOARD_IMPORT_FLOW_NO_KEY,
  DASHBOARD_IMPORT_FLOW_NO_SEGMENT,
  DASHBOARD_IMPORT_FLOW_NO_TEMPLATE,
  DASHBOARD_IMPORT_FLOW_NO_TOPIC,
  DASHBOARD_IMPORT_FLOW_NO_TRIGGER,
  DASHBOARD_IMPORT_FLOW_NO_TYPE,
  DASHBOARD_IMPORT_FLOW_NOWHERE,
  DASHBOARD_IMPORT_FLOW_TRIGGERS,
  DASHBOARD_IMPORT_FLOW_TWO_WAYS,
  DASHBOARD_IMPORT_KEY_FILL,
  DASHBOARD_IMPORT_MANY_REPLIES,
  DASHBOARD_IMPORT_STEP_ID_MAX,
  DASHBOARD_IMPORT_STEP_PREFIX,
  DASHBOARD_IMPORT_UNITS,
  RESEND_CONDITION_OPERATORS,
  RESEND_CONNECTION_TYPES,
  RESEND_CONTACT_SLOTS,
  RESEND_DURATION,
  RESEND_DURATION_PART,
  RESEND_FIELD_SCOPES,
  RESEND_KEY_LETTER_FIRST,
  RESEND_KEY_UNSAFE,
  RESEND_PROPERTIES_FIELD,
  RESEND_RULE_MATCHES,
  RESEND_RULE_TYPES,
  RESEND_STEP_EXITS,
  RESEND_STEP_TYPES,
  RESEND_SYSTEM_EVENT_PREFIX,
  RESEND_UNSUBSCRIBED_FIELD,
  RESEND_UNSUBSCRIBED_PATH,
  RESEND_VAR_KEY,
  RESEND_VARIABLE,
  RESEND_VARIABLE_NAME,
  dashboardImportFlowBuiltIn,
  dashboardImportFlowDuration,
  dashboardImportFlowEventName,
  dashboardImportFlowExit,
  dashboardImportFlowField,
  dashboardImportFlowFill,
  dashboardImportFlowKind,
  dashboardImportFlowOperator,
  dashboardImportFlowProperty,
  dashboardImportFlowResendEvent,
  dashboardImportFlowRuleType,
  dashboardImportFlowSameKey,
  dashboardImportFlowSets,
  dashboardImportFlowTarget,
  dashboardImportFlowTemplateDraft,
  dashboardImportFlowTemplateMissing,
  dashboardImportFlowValue,
  dashboardImportFlowVariable,
  dashboardImportLeftOut,
  dashboardImportStepNote,
  dashboardImportStepProblem,
  dashboardImportSubjectFallbackNote,
  dashboardImportVariableNote,
} from '#api/constants/dashboard-imports'
import { DASHBOARD_RESEND_TIME_UNITS } from '#api/constants/dashboard-resend'
import { DASHBOARD_CONTACT_STATUSES, DASHBOARD_TEMPLATE_STATUSES } from '#api/constants/dashboard-sets'
import { valuesOf } from '#api/constants/sets'
import { flowProblems, normalizedSteps } from '#api/lib/dashboard/automation-flow'
import type {
  DashboardAutomationStep,
  DashboardAutomationTrigger,
  DashboardCondition,
  DashboardConditionLeaf,
} from '#api/types/interfaces/dashboard-automations'
import type {
  DashboardImportConditions,
  DashboardImportDuration,
  DashboardImportFlow,
  DashboardImportFlowRefs,
  DashboardImportFlowWork,
  DashboardImportTarget,
  DashboardImportWaited,
  DashboardSourceAutomation,
  DashboardSourceConnection,
  DashboardSourceStep,
  ResendRuleWire,
} from '#api/types/interfaces/dashboard-imports'
import type { DashboardConditionOperator, DashboardDurationUnit } from '#api/types/types/dashboard-automations'
import type { ResendStepType } from '#api/types/types/dashboard-imports'

const textOf = (value: unknown): string => (typeof value === 'string' ? value.trim() : '')

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isAbsent = (value: unknown): boolean => value === undefined || value === null

const problem = (work: DashboardImportFlowWork, step: string, text: string): null => {
  work.problems.push(dashboardImportStepProblem(step, text))
  return null
}

const noted = (work: DashboardImportFlowWork, step: string, note: string): void => {
  work.notes.push(dashboardImportStepNote(step, note))
}

const stepTypeOf = (type: string): ResendStepType | undefined =>
  valuesOf(RESEND_STEP_TYPES).find((known) => known === type)

const idsOf = (keys: string[]): Map<string, string> => {
  const ids = new Map<string, string>()
  const taken = new Set<string>()
  for (const key of keys) {
    const safe = key.replace(RESEND_KEY_UNSAFE, DASHBOARD_IMPORT_KEY_FILL)
    const lettered = RESEND_KEY_LETTER_FIRST.test(safe) ? safe : `${DASHBOARD_IMPORT_STEP_PREFIX}${safe}`
    const base = lettered.slice(0, DASHBOARD_IMPORT_STEP_ID_MAX)
    let id = base
    for (let count = 2; taken.has(id); count += 1) {
      const suffix = `${DASHBOARD_IMPORT_KEY_FILL}${count}`
      id = `${base.slice(0, DASHBOARD_IMPORT_STEP_ID_MAX - suffix.length)}${suffix}`
    }
    taken.add(id)
    ids.set(key, id)
  }
  return ids
}

const waitedOf = (path: string, waits: string[]): DashboardImportWaited | null => {
  const event = waits
    .filter((name) => path.startsWith(`${name}${DASHBOARD_DATA_PATH_SEPARATOR}`))
    .reduce((longest, name) => (name.length > longest.length ? name : longest), '')
  const field = event ? path.slice(event.length + DASHBOARD_DATA_PATH_SEPARATOR.length) : ''
  return event && field ? { event, field } : null
}

const slotNameOf = (path: string, work: DashboardImportFlowWork): string | null => {
  const [scope = '', ...rest] = path.split(DASHBOARD_DATA_PATH_SEPARATOR)
  if (scope === RESEND_FIELD_SCOPES.EVENT) return rest.length === 1 ? (rest[0] ?? null) : null
  if (scope === RESEND_FIELD_SCOPES.WAIT_EVENTS) {
    return waitedOf(rest.join(DASHBOARD_DATA_PATH_SEPARATOR), work.waits)?.field ?? null
  }
  if (scope !== RESEND_FIELD_SCOPES.CONTACT) return null
  return rest.length === 2 && rest[0] === RESEND_PROPERTIES_FIELD ? (rest[1] ?? null) : null
}

const slotOf = (path: string, work: DashboardImportFlowWork): string | null => {
  const own = path.startsWith(`${RESEND_FIELD_SCOPES.CONTACT}${DASHBOARD_DATA_PATH_SEPARATOR}`)
    ? RESEND_CONTACT_SLOTS[path]
    : undefined
  if (own) return `{{${own}}}`
  const name = slotNameOf(path, work)
  return name && RESEND_VARIABLE_NAME.test(name) && !DASHBOARD_IMPORT_FIXED_SLOTS.includes(name)
    ? `{{${name}}}`
    : null
}

const varOf = (value: unknown): string | null => {
  const path = isRecord(value) ? value[RESEND_VAR_KEY] : undefined
  return typeof path === 'string' ? path.trim() : null
}

const plainOf = (value: unknown): string | null => {
  if (typeof value === 'string') return value
  return typeof value === 'number' || typeof value === 'boolean' ? String(value) : null
}

const conditionValueOf = (
  value: unknown,
  work: DashboardImportFlowWork,
): string | number | boolean | null => {
  if (typeof value === 'string') return value.length <= DASHBOARD_TEXT_MAX ? value : null
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'boolean') return value
  const path = varOf(value)
  return path === null ? null : slotOf(path, work)
}

const targetOf = (field: string, work: DashboardImportFlowWork): DashboardImportTarget | null => {
  const [scope = '', ...rest] = field.split(DASHBOARD_DATA_PATH_SEPARATOR)
  const path = rest.join(DASHBOARD_DATA_PATH_SEPARATOR)
  if (!path) return null
  if (scope === RESEND_FIELD_SCOPES.EVENT) return { kind: DASHBOARD_CONDITION_KINDS.DATA, field: path }
  if (scope === RESEND_FIELD_SCOPES.WAIT_EVENTS) {
    const waited = waitedOf(path, work.waits)
    return waited
      ? { kind: DASHBOARD_CONDITION_KINDS.WAITED, event: waited.event, field: waited.field }
      : null
  }
  if (scope !== RESEND_FIELD_SCOPES.CONTACT) return null
  const own = RESEND_CONTACT_SLOTS[field]
  if (own) return { kind: DASHBOARD_CONDITION_KINDS.CONTACT, field: own }
  const property = rest.length === 2 && rest[0] === RESEND_PROPERTIES_FIELD ? (rest[1] ?? '') : ''
  return DASHBOARD_PROPERTY_KEY.test(property) && !DASHBOARD_IMPORT_CONTACT_FIELDS.includes(property)
    ? { kind: DASHBOARD_CONDITION_KINDS.CONTACT, field: property }
    : null
}

const unsubscribedOf = (
  rule: ResendRuleWire,
  operator: DashboardConditionOperator,
  step: string,
  work: DashboardImportFlowWork,
): DashboardConditionLeaf | null => {
  const equal = operator === DASHBOARD_CONDITION_OPERATORS.EQUALS
  if (!equal && operator !== DASHBOARD_CONDITION_OPERATORS.NOT_EQUALS) {
    return problem(work, step, dashboardImportFlowField(RESEND_UNSUBSCRIBED_PATH))
  }
  if (typeof rule.value !== 'boolean') {
    return problem(work, step, dashboardImportFlowValue(RESEND_UNSUBSCRIBED_PATH))
  }
  return equal === rule.value
    ? { kind: DASHBOARD_CONDITION_KINDS.SUBSCRIBED, not: true }
    : { kind: DASHBOARD_CONDITION_KINDS.SUBSCRIBED }
}

const leafOf = (
  rule: ResendRuleWire,
  step: string,
  work: DashboardImportFlowWork,
): DashboardConditionLeaf | null => {
  const field = textOf(rule.field)
  const named = textOf(rule.operator)
  const operator = RESEND_CONDITION_OPERATORS[named]
  if (!operator) return problem(work, step, dashboardImportFlowOperator(named))
  if (field === RESEND_UNSUBSCRIBED_PATH) return unsubscribedOf(rule, operator, step, work)
  const target = targetOf(field, work)
  if (!target) return problem(work, step, dashboardImportFlowField(field))
  if (!DASHBOARD_VALUE_OPERATORS.includes(operator)) return { ...target, operator }
  const value = conditionValueOf(rule.value, work)
  return value === null
    ? problem(work, step, dashboardImportFlowValue(field))
    : { ...target, operator, value }
}

const rulesOf = (rule: ResendRuleWire): ResendRuleWire[] =>
  (Array.isArray(rule.rules) ? rule.rules : []).map((inner) => (isRecord(inner) ? inner : {}))

const groupRulesOf = (
  rule: ResendRuleWire,
  step: string,
  work: DashboardImportFlowWork,
): ResendRuleWire[] | null => {
  const rules = rulesOf(rule)
  if (rules.length === 0) return problem(work, step, DASHBOARD_IMPORT_FLOW_EMPTY_GROUP)
  return rules.length > DASHBOARD_AUTOMATION_CONDITIONS_MAX
    ? problem(work, step, DASHBOARD_IMPORT_FLOW_MANY_RULES)
    : rules
}

const isLeaf = (rule: ResendRuleWire): boolean => textOf(rule.type) === RESEND_RULE_TYPES.RULE

const groupOf = (
  rule: ResendRuleWire,
  step: string,
  work: DashboardImportFlowWork,
): DashboardCondition | null => {
  if (isLeaf(rule)) return leafOf(rule, step, work)
  const type = textOf(rule.type)
  const match = RESEND_RULE_MATCHES[type]
  if (!match) return problem(work, step, dashboardImportFlowRuleType(type))
  const rules = groupRulesOf(rule, step, work)
  if (!rules) return null
  if (!rules.every(isLeaf)) return problem(work, step, DASHBOARD_IMPORT_FLOW_DEEP)
  const leaves = rules.map((inner) => leafOf(inner, step, work))
  return leaves.every((leaf): leaf is DashboardConditionLeaf => leaf !== null)
    ? { kind: DASHBOARD_CONDITION_KINDS.GROUP, match, conditions: leaves }
    : null
}

const conditionsOf = (
  rule: ResendRuleWire,
  step: string,
  work: DashboardImportFlowWork,
): DashboardImportConditions | null => {
  if (isLeaf(rule)) {
    const leaf = leafOf(rule, step, work)
    return leaf ? { match: DASHBOARD_CONDITION_MATCHES.ALL, conditions: [leaf] } : null
  }
  const type = textOf(rule.type)
  const match = RESEND_RULE_MATCHES[type]
  if (!match) return problem(work, step, dashboardImportFlowRuleType(type))
  const rules = groupRulesOf(rule, step, work)
  if (!rules) return null
  const conditions = rules.map((inner) => groupOf(inner, step, work))
  return conditions.every((condition): condition is DashboardCondition => condition !== null)
    ? { match, conditions }
    : null
}

const unitOfPart = (part: RegExpExecArray | RegExpMatchArray): DashboardDurationUnit | undefined =>
  DASHBOARD_IMPORT_UNITS.find(
    (unit) => DASHBOARD_DURATION_MS[unit] === DASHBOARD_RESEND_TIME_UNITS[part[2] ?? ''],
  )

export const durationOf = (text: string): DashboardImportDuration | null => {
  const phrase = text.trim().toLowerCase()
  if (!RESEND_DURATION.test(phrase)) return null
  const parts = [...phrase.matchAll(RESEND_DURATION_PART)]
  let length = 0
  for (const part of parts) {
    const each = DASHBOARD_RESEND_TIME_UNITS[part[2] ?? '']
    if (each === undefined) return null
    length += Number(part[1]) * each
  }
  const whole = Math.round(length)
  const [only] = parts
  const written = parts.length === 1 && only ? unitOfPart(only) : undefined
  const unit =
    written && whole % DASHBOARD_DURATION_MS[written] === 0
      ? written
      : DASHBOARD_IMPORT_UNITS.find((candidate) => whole % DASHBOARD_DURATION_MS[candidate] === 0)
  return unit && whole > 0 && whole <= DASHBOARD_AUTOMATION_WAIT_MAX_MS
    ? { amount: whole / DASHBOARD_DURATION_MS[unit], unit }
    : null
}

const eventProblemOf = (name: string): string | null => {
  if (!name) return DASHBOARD_IMPORT_FLOW_NO_EVENT
  if (name.startsWith(RESEND_SYSTEM_EVENT_PREFIX)) return dashboardImportFlowResendEvent(name)
  if (!DASHBOARD_EVENT_NAME.test(name)) return dashboardImportFlowEventName(name)
  return DASHBOARD_SYSTEM_EVENT_PREFIXES.some((prefix) => name.startsWith(prefix))
    ? dashboardImportFlowBuiltIn(name)
    : null
}

const exitsOf = (
  step: DashboardSourceStep,
  type: ResendStepType,
  connections: DashboardSourceConnection[],
  work: DashboardImportFlowWork,
): Record<string, string> | null => {
  const allowed = RESEND_STEP_EXITS[type]
  const exits: Record<string, string> = {}
  for (const connection of connections.filter((each) => each.from === step.key)) {
    if (!allowed.some((exit) => exit === connection.type)) {
      return problem(
        work,
        step.key,
        type === RESEND_STEP_TYPES.CONTACT_DELETE
          ? DASHBOARD_IMPORT_FLOW_AFTER_DELETE
          : dashboardImportFlowExit(connection.type),
      )
    }
    if (exits[connection.type] !== undefined) {
      return problem(work, step.key, DASHBOARD_IMPORT_FLOW_TWO_WAYS)
    }
    if (!work.ids.has(connection.to)) {
      return problem(work, step.key, dashboardImportFlowTarget(connection.to))
    }
    exits[connection.type] = connection.to
  }
  return exits
}

const orderOf = (
  steps: DashboardSourceStep[],
  first: string | undefined,
  connections: DashboardSourceConnection[],
): DashboardSourceStep[] => {
  const byKey = new Map(steps.map((step) => [step.key, step]))
  const seen = new Set<string>()
  const queue = first ? [first] : []
  while (queue.length > 0) {
    const key = queue.shift() ?? ''
    if (seen.has(key) || !byKey.has(key)) continue
    seen.add(key)
    queue.push(
      ...connections.filter((connection) => connection.from === key).map((each) => each.to),
    )
  }
  return [
    ...[...seen].flatMap((key) => byKey.get(key) ?? []),
    ...steps.filter((step) => !seen.has(step.key)),
  ]
}

const textValueOf = (
  value: unknown,
  max: number,
  work: DashboardImportFlowWork,
): string | null => {
  const plain = plainOf(value)
  if (plain !== null) return plain.length <= max ? plain : null
  const path = varOf(value)
  return path === null ? null : slotOf(path, work)
}

const problemOfValue = (value: unknown, otherwise: string): string => {
  const path = varOf(value)
  return path === null ? otherwise : dashboardImportFlowVariable(path)
}

const variablesOf = (
  value: unknown,
  step: string,
  work: DashboardImportFlowWork,
): Record<string, string> | null => {
  const filled: Record<string, string> = {}
  for (const [name, raw] of Object.entries(isRecord(value) ? value : {})) {
    const text = textValueOf(raw, DASHBOARD_VARIABLE_MAX, work)
    if (text === null) return problem(work, step, problemOfValue(raw, dashboardImportFlowFill(name)))
    filled[name] = text
  }
  return filled
}

const subjectOf = (source: string, step: string, work: DashboardImportFlowWork): string =>
  source.replace(RESEND_VARIABLE, (whole: string, name: string, fallback?: string) => {
    if (!RESEND_VARIABLE_NAME.test(name)) {
      noted(work, step, dashboardImportVariableNote(name))
      return whole
    }
    if (fallback?.trim()) noted(work, step, dashboardImportSubjectFallbackNote(name))
    return `{{${name}}}`
  })

const repliesOf = (value: unknown): string[] =>
  (Array.isArray(value) ? value : [value]).map(textOf).filter((reply) => reply !== '')

const sendOf = async (
  step: DashboardSourceStep,
  id: string,
  next: string | null,
  work: DashboardImportFlowWork,
  refs: DashboardImportFlowRefs,
): Promise<DashboardAutomationStep | null> => {
  const { config, key } = step
  const held = isRecord(config.template) ? config.template : {}
  const ref = textOf(held.id)
  if (!ref) return problem(work, key, DASHBOARD_IMPORT_FLOW_NO_TEMPLATE)
  const variables = variablesOf(held.variables, key, work)
  if (!variables) return null
  const template = await refs.template(ref)
  if (!template) noted(work, key, dashboardImportFlowTemplateMissing(ref))
  else if (template.status !== DASHBOARD_TEMPLATE_STATUSES.PUBLISHED) {
    noted(work, key, dashboardImportFlowTemplateDraft(template.name))
  }
  const topic = textOf(config.topic_id)
  const topicId = topic ? await refs.topic(topic) : null
  if (topic && !topicId) noted(work, key, DASHBOARD_IMPORT_FLOW_NO_TOPIC)
  const replies = repliesOf(config.reply_to)
  if (replies.length > 1) noted(work, key, DASHBOARD_IMPORT_MANY_REPLIES)
  const from = textOf(config.from)
  const subject = textOf(config.subject)
  return {
    id,
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL,
    template: template?.id ?? ref,
    ...(Object.keys(variables).length > 0 ? { variables } : {}),
    ...(from ? { from } : {}),
    ...(subject ? { subject: subjectOf(subject, key, work) } : {}),
    ...(replies[0] ? { replyTo: replies[0] } : {}),
    ...(topicId ? { topicId } : {}),
    next,
  }
}

const propertiesOf = (
  value: unknown,
  step: string,
  work: DashboardImportFlowWork,
): Record<string, string | number | boolean | null> | null => {
  const changes: Record<string, string | number | boolean | null> = {}
  for (const [name, raw] of Object.entries(isRecord(value) ? value : {})) {
    if (!DASHBOARD_PROPERTY_KEY.test(name)) {
      return problem(work, step, dashboardImportFlowProperty(name))
    }
    if (raw === null || typeof raw === 'boolean' || (typeof raw === 'number' && Number.isFinite(raw))) {
      changes[name] = raw
      continue
    }
    const text = textValueOf(raw, DASHBOARD_PROPERTY_VALUE_MAX, work)
    if (text === null) return problem(work, step, problemOfValue(raw, dashboardImportFlowSets(name)))
    changes[name] = text
  }
  return changes
}

const updateOf = (
  step: DashboardSourceStep,
  id: string,
  next: string | null,
  work: DashboardImportFlowWork,
): DashboardAutomationStep | null => {
  const { config, key } = step
  const firstName = isAbsent(config.first_name)
    ? undefined
    : textValueOf(config.first_name, DASHBOARD_NAME_MAX, work)
  if (firstName === null) {
    return problem(work, key, problemOfValue(config.first_name, dashboardImportFlowSets(DASHBOARD_FIRST_NAME_KEY)))
  }
  const lastName = isAbsent(config.last_name)
    ? undefined
    : textValueOf(config.last_name, DASHBOARD_NAME_MAX, work)
  if (lastName === null) {
    return problem(work, key, problemOfValue(config.last_name, dashboardImportFlowSets(DASHBOARD_LAST_NAME_KEY)))
  }
  const unsubscribed = config.unsubscribed
  if (!isAbsent(unsubscribed) && typeof unsubscribed !== 'boolean') {
    return problem(work, key, problemOfValue(unsubscribed, dashboardImportFlowSets(RESEND_UNSUBSCRIBED_FIELD)))
  }
  const properties = isAbsent(config.properties) ? {} : propertiesOf(config.properties, key, work)
  if (!properties) return null
  return {
    id,
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.UPDATE_CONTACT,
    ...(firstName === undefined ? {} : { firstName: firstName.trim() }),
    ...(lastName === undefined ? {} : { lastName: lastName.trim() }),
    ...(typeof unsubscribed === 'boolean'
      ? {
          subscription: unsubscribed
            ? DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED
            : DASHBOARD_CONTACT_STATUSES.SUBSCRIBED,
        }
      : {}),
    ...(Object.keys(properties).length > 0 ? { properties } : {}),
    next,
  }
}

const waitOf = (
  step: DashboardSourceStep,
  id: string,
  exitTo: (type: string) => string | null,
  work: DashboardImportFlowWork,
): DashboardAutomationStep | null => {
  const { config, key } = step
  const event = textOf(config.event_name)
  const wrong = eventProblemOf(event)
  if (wrong) return problem(work, key, wrong)
  const said = textOf(config.timeout)
  const timeout = said ? durationOf(said) : null
  if (said && !timeout) return problem(work, key, dashboardImportFlowDuration(said))
  const filter = isRecord(config.filter_rule) ? conditionsOf(config.filter_rule, key, work) : null
  if (isRecord(config.filter_rule) && !filter) return null
  return {
    id,
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.WAIT_FOR_EVENT,
    event,
    ...timeout,
    ...filter,
    yes: exitTo(RESEND_CONNECTION_TYPES.EVENT_RECEIVED),
    no: exitTo(RESEND_CONNECTION_TYPES.TIMEOUT),
  }
}

const stepOf = async (
  step: DashboardSourceStep,
  type: ResendStepType,
  exits: Record<string, string>,
  work: DashboardImportFlowWork,
  refs: DashboardImportFlowRefs,
): Promise<DashboardAutomationStep | null> => {
  const { config, key } = step
  const id = work.ids.get(key) ?? key
  const exitTo = (exit: string): string | null => work.ids.get(exits[exit] ?? '') ?? null
  const next = exitTo(RESEND_CONNECTION_TYPES.DEFAULT)
  if (type === RESEND_STEP_TYPES.CONDITION) {
    const tests = conditionsOf(config, key, work)
    return tests
      ? {
          id,
          kind: DASHBOARD_AUTOMATION_STEP_KINDS.CONDITION,
          ...tests,
          yes: exitTo(RESEND_CONNECTION_TYPES.CONDITION_MET),
          no: exitTo(RESEND_CONNECTION_TYPES.CONDITION_NOT_MET),
        }
      : null
  }
  if (type === RESEND_STEP_TYPES.DELAY) {
    const said = textOf(config.duration)
    if (!said) return problem(work, key, DASHBOARD_IMPORT_FLOW_NO_DURATION)
    const wait = durationOf(said)
    return wait
      ? { id, kind: DASHBOARD_AUTOMATION_STEP_KINDS.DELAY, ...wait, next }
      : problem(work, key, dashboardImportFlowDuration(said))
  }
  if (type === RESEND_STEP_TYPES.WAIT_FOR_EVENT) return waitOf(step, id, exitTo, work)
  if (type === RESEND_STEP_TYPES.SEND_EMAIL) return sendOf(step, id, next, work, refs)
  if (type === RESEND_STEP_TYPES.CONTACT_UPDATE) return updateOf(step, id, next, work)
  if (type === RESEND_STEP_TYPES.CONTACT_DELETE) {
    return { id, kind: DASHBOARD_AUTOMATION_STEP_KINDS.DELETE_CONTACT }
  }
  const segment = textOf(config.segment_id)
  const audienceId = segment ? await refs.audience(segment) : null
  if (!audienceId) noted(work, key, DASHBOARD_IMPORT_FLOW_NO_SEGMENT)
  return {
    id,
    kind: DASHBOARD_AUTOMATION_STEP_KINDS.ADD_TO_AUDIENCE,
    ...(audienceId ? { audienceId } : {}),
    next,
  }
}

const leftOut = (problemText: string): DashboardImportFlow => ({
  trigger: DASHBOARD_AUTOMATION_TRIGGER,
  steps: [],
  notes: [],
  problem: dashboardImportLeftOut(problemText),
})

const stopped = (work: DashboardImportFlowWork): DashboardImportFlow | null => {
  const [first] = work.problems
  return first ? leftOut(first) : null
}

const keyOfId = (work: DashboardImportFlowWork, id: string): string =>
  [...work.ids].find(([, held]) => held === id)?.[0] ?? id

export const resendFlowOf = async (
  automation: DashboardSourceAutomation,
  refs: DashboardImportFlowRefs,
): Promise<DashboardImportFlow> => {
  const work: DashboardImportFlowWork = { ids: new Map(), waits: [], problems: [], notes: [] }
  const keys = automation.steps.map((step) => step.key)
  if (keys.some((key) => !key)) return leftOut(DASHBOARD_IMPORT_FLOW_NO_KEY)
  const twice = keys.find((key, index) => keys.indexOf(key) !== index)
  if (twice) return leftOut(dashboardImportFlowSameKey(twice))
  const triggers = automation.steps.filter((step) => step.type === RESEND_STEP_TYPES.TRIGGER)
  const [start] = triggers
  if (!start) return leftOut(DASHBOARD_IMPORT_FLOW_NO_TRIGGER)
  if (triggers.length > 1) return leftOut(DASHBOARD_IMPORT_FLOW_TRIGGERS)
  const stray = automation.steps.find((step) => !stepTypeOf(step.type))
  if (stray) {
    return leftOut(
      dashboardImportStepProblem(
        stray.key,
        stray.type ? dashboardImportFlowKind(stray.type) : DASHBOARD_IMPORT_FLOW_NO_TYPE,
      ),
    )
  }
  const event = textOf(start.config.event_name)
  const wrong = eventProblemOf(event)
  if (wrong) return leftOut(dashboardImportStepProblem(start.key, wrong))
  const others = automation.steps.filter((step) => step !== start)
  work.ids = idsOf(others.map((step) => step.key))
  work.waits = others.flatMap((step) =>
    step.type === RESEND_STEP_TYPES.WAIT_FOR_EVENT && textOf(step.config.event_name)
      ? [textOf(step.config.event_name)]
      : [],
  )
  const entry = exitsOf(start, RESEND_STEP_TYPES.TRIGGER, automation.connections, work)
  const first = entry?.[RESEND_CONNECTION_TYPES.DEFAULT]
  const blocked = stopped(work)
  if (blocked) return blocked
  if (!first && others.length > 0) {
    return leftOut(dashboardImportStepProblem(start.key, DASHBOARD_IMPORT_FLOW_NOWHERE))
  }
  const steps: DashboardAutomationStep[] = []
  for (const step of orderOf(others, first, automation.connections)) {
    const type = stepTypeOf(step.type) ?? RESEND_STEP_TYPES.TRIGGER
    const exits = exitsOf(step, type, automation.connections, work)
    const made = exits ? await stepOf(step, type, exits, work, refs) : null
    const halted = stopped(work)
    if (halted) return halted
    if (made) steps.push(made)
  }
  const trigger: DashboardAutomationTrigger = {
    kind: DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT,
    event,
  }
  const circle = flowProblems({
    trigger,
    settings: DASHBOARD_AUTOMATION_SETTINGS,
    steps: normalizedSteps(steps),
  }).find((found) => found.code === DASHBOARD_PROBLEM_CODES.LOOP)
  if (circle) {
    return leftOut(
      dashboardImportStepProblem(keyOfId(work, circle.step ?? ''), DASHBOARD_IMPORT_FLOW_CIRCLE),
    )
  }
  return { trigger, steps, notes: work.notes, problem: null }
}

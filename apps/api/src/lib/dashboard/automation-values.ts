import {
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_CONDITION_EMAIL_STATUSES,
  DASHBOARD_CONDITION_FILLED_MAX,
  DASHBOARD_CONDITION_KINDS,
  DASHBOARD_CONDITION_MATCHES,
  DASHBOARD_CONDITION_OPERATORS,
  DASHBOARD_DATA_PATH_SEPARATOR,
  DASHBOARD_KEY_SEPARATOR,
  DASHBOARD_STEP_OUTCOMES,
  dashboardPassKey,
  dashboardPersonKey,
} from '#api/constants/dashboard-automations'
import {
  DASHBOARD_EMAIL_KEY,
  DASHBOARD_FIRST_NAME_KEY,
  DASHBOARD_LAST_NAME_KEY,
  DASHBOARD_UNSUBSCRIBE_KEY,
} from '#api/constants/dashboard-broadcasts'
import { DASHBOARD_DAY_MS } from '#api/constants/dashboard'
import { DASHBOARD_NO_FALLBACKS } from '#api/constants/dashboard-email-topics'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_CONTACT_STATUSES,
  DASHBOARD_EMAIL_STATUSES,
} from '#api/constants/dashboard-sets'
import { contactIn } from '#api/lib/dashboard/contact-rows'
import { filledSlots } from '#api/lib/dashboard/slots'
import type {
  DashboardAutomationRunRow,
  DashboardCondition,
  DashboardConditionLeaf,
  DashboardRunPerson,
} from '#api/types/interfaces/dashboard-automations'
import type { DashboardContactRow, DashboardStore } from '#api/types/interfaces/dashboard'
import type {
  DashboardConditionMatch,
  DashboardConditionOperator,
} from '#api/types/types/dashboard-automations'

export const failedTriesOf = (run: DashboardAutomationRunRow, stepId?: string): number =>
  run.log.filter(
    (entry) =>
      entry.outcome === DASHBOARD_STEP_OUTCOMES.FAILED &&
      (stepId === undefined || entry.id === stepId),
  ).length

export const passKeyOf = (run: DashboardAutomationRunRow, stepId: string): string =>
  dashboardPassKey(stepId, run.visits?.[stepId] ?? 1)

export const personKeyOf = (workspaceId: string, email: string): string =>
  dashboardPersonKey(workspaceId, email)

export const waitKeyOf = (workspaceId: string, email: string, event: string): string =>
  [workspaceId, email, event].join(DASHBOARD_KEY_SEPARATOR)

export const aiWaitKeyOf = (workspaceId: string): string =>
  [workspaceId, DASHBOARD_AUTOMATION_STEP_KINDS.ASK_AI].join(DASHBOARD_KEY_SEPARATOR)

export const parkKeyOf = (workspaceId: string, automationId: string): string =>
  [workspaceId, automationId].join(DASHBOARD_KEY_SEPARATOR)

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const dataValueOf = (data: Record<string, unknown>, path: string): unknown =>
  path
    .split(DASHBOARD_DATA_PATH_SEPARATOR)
    .reduce<unknown>(
      (node, key) => (isRecord(node) && Object.hasOwn(node, key) ? node[key] : undefined),
      data,
    )

const plainText = (value: unknown): string | null => {
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return null
}

const textValues = (data: Record<string, unknown>): Record<string, string> =>
  Object.fromEntries(
    Object.entries(data).flatMap(([key, value]) => {
      const text = plainText(value)
      return text === null ? [] : [[key, text]]
    }),
  )

export const slotValuesOf = (
  person: DashboardRunPerson,
  run: DashboardAutomationRunRow,
  unsubscribeUrl: string,
  fallbacks: Record<string, string>,
): Record<string, string> => {
  const data = textValues(run.data)
  const waited: Record<string, string> = Object.assign(
    {},
    ...Object.values(run.waited).map(textValues),
  )
  const contact = person.contact
  return {
    ...fallbacks,
    ...textValues(contact?.properties ?? {}),
    ...data,
    ...waited,
    [DASHBOARD_FIRST_NAME_KEY]: contact?.firstName || data[DASHBOARD_FIRST_NAME_KEY] || '',
    [DASHBOARD_LAST_NAME_KEY]: contact?.lastName || data[DASHBOARD_LAST_NAME_KEY] || '',
    [DASHBOARD_EMAIL_KEY]: person.email,
    [DASHBOARD_UNSUBSCRIBE_KEY]: unsubscribeUrl,
  }
}

const contactValueOf = (person: DashboardRunPerson, field: string): unknown => {
  const contact: DashboardContactRow | null = person.contact
  if (field === DASHBOARD_EMAIL_KEY) return person.email
  if (!contact) return undefined
  if (field === DASHBOARD_FIRST_NAME_KEY) return contact.firstName
  if (field === DASHBOARD_LAST_NAME_KEY) return contact.lastName
  if (field === 'status') return contact.status
  return contact.properties[field]
}

const numberOf = (value: unknown): number | null => {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value !== 'string' || value.trim() === '') return null
  const plain = Number(value)
  if (Number.isFinite(plain)) return plain
  const moment = Date.parse(value)
  return Number.isNaN(moment) ? null : moment
}

const lowered = (value: unknown): string => String(value).toLowerCase()

const isEmpty = (value: unknown): boolean =>
  value === undefined ||
  value === null ||
  value === '' ||
  (Array.isArray(value) && value.length === 0)

const ordered = (
  actual: unknown,
  expected: unknown,
  test: (left: number, right: number) => boolean,
): boolean => {
  const left = numberOf(actual)
  const right = numberOf(expected)
  return left !== null && right !== null && test(left, right)
}

const sameValue = (actual: unknown, expected: unknown): boolean => {
  const left = numberOf(actual)
  const right = numberOf(expected)
  if (typeof actual !== 'boolean' && left !== null && right !== null) return left === right
  return lowered(actual) === lowered(expected)
}

const holdsIn = (actual: unknown, expected: unknown): boolean =>
  Array.isArray(actual)
    ? actual.some((item) => sameValue(item, expected))
    : lowered(actual).includes(lowered(expected))

export const compared = (
  actual: unknown,
  operator: DashboardConditionOperator,
  expected: unknown,
): boolean => {
  if (operator === DASHBOARD_CONDITION_OPERATORS.IS_EMPTY) return isEmpty(actual)
  if (isEmpty(actual)) return false
  if (operator === DASHBOARD_CONDITION_OPERATORS.EXISTS) return true
  if (operator === DASHBOARD_CONDITION_OPERATORS.EQUALS) return sameValue(actual, expected)
  if (operator === DASHBOARD_CONDITION_OPERATORS.NOT_EQUALS) return !sameValue(actual, expected)
  if (operator === DASHBOARD_CONDITION_OPERATORS.GREATER_THAN) {
    return ordered(actual, expected, (left, right) => left > right)
  }
  if (operator === DASHBOARD_CONDITION_OPERATORS.GREATER_OR_EQUAL) {
    return ordered(actual, expected, (left, right) => left >= right)
  }
  if (operator === DASHBOARD_CONDITION_OPERATORS.LESS_THAN) {
    return ordered(actual, expected, (left, right) => left < right)
  }
  if (operator === DASHBOARD_CONDITION_OPERATORS.LESS_OR_EQUAL) {
    return ordered(actual, expected, (left, right) => left <= right)
  }
  if (operator === DASHBOARD_CONDITION_OPERATORS.CONTAINS) return holdsIn(actual, expected)
  if (operator === DASHBOARD_CONDITION_OPERATORS.NOT_CONTAINS) return !holdsIn(actual, expected)
  if (operator === DASHBOARD_CONDITION_OPERATORS.STARTS_WITH) {
    return lowered(actual).startsWith(lowered(expected))
  }
  return lowered(actual).endsWith(lowered(expected))
}

const emailReached = async (
  store: DashboardStore,
  run: DashboardAutomationRunRow,
  leaf: DashboardConditionLeaf,
): Promise<boolean> => {
  const sent = run.log.findLast((entry) => entry.id === leaf.step && entry.emailId)
  if (!sent?.emailId || !leaf.status) return false
  const email = await store.get(DASHBOARD_COLLECTIONS.EMAILS, run.workspaceId, sent.emailId)
  if (!email) return false
  const seen = new Set<string>(email.events.map((event) => event.type))
  if (leaf.status === DASHBOARD_CONDITION_EMAIL_STATUSES.OPENED) {
    return seen.has(DASHBOARD_EMAIL_STATUSES.OPENED) || seen.has(DASHBOARD_EMAIL_STATUSES.CLICKED)
  }
  return seen.has(leaf.status)
}

const eventHappened = async (
  store: DashboardStore,
  run: DashboardAutomationRunRow,
  leaf: DashboardConditionLeaf,
  now: number,
): Promise<boolean> => {
  if (!leaf.event) return false
  const since = leaf.withinDays ? now - leaf.withinDays * DASHBOARD_DAY_MS : run.createdAt
  const found = await store.rows(DASHBOARD_COLLECTIONS.EVENT_LOGS, {
    workspaceId: run.workspaceId,
    filters: { name: leaf.event, email: run.email },
    since,
    limit: 1,
    offset: 0,
  })
  return found.length > 0
}

const inAudience = async (
  store: DashboardStore,
  run: DashboardAutomationRunRow,
  audienceId: string,
): Promise<boolean> =>
  Boolean(await contactIn(store, run.workspaceId, audienceId, run.email))

const leafHolds = async (
  store: DashboardStore,
  leaf: DashboardConditionLeaf,
  run: DashboardAutomationRunRow,
  person: DashboardRunPerson,
  data: Record<string, unknown>,
  now: number,
): Promise<boolean> => {
  const expected =
    typeof leaf.value === 'string'
      ? filledSlots(
          leaf.value,
          slotValuesOf(person, run, '', DASHBOARD_NO_FALLBACKS),
          false,
          DASHBOARD_CONDITION_FILLED_MAX,
        )
      : leaf.value
  const valued = (actual: unknown): boolean =>
    leaf.operator ? compared(actual, leaf.operator, expected) : false
  if (leaf.kind === DASHBOARD_CONDITION_KINDS.DATA) return valued(dataValueOf(data, leaf.field ?? ''))
  if (leaf.kind === DASHBOARD_CONDITION_KINDS.WAITED) {
    return valued(dataValueOf(run.waited[leaf.event ?? ''] ?? {}, leaf.field ?? ''))
  }
  if (leaf.kind === DASHBOARD_CONDITION_KINDS.CONTACT) {
    return valued(contactValueOf(person, leaf.field ?? ''))
  }
  if (leaf.kind === DASHBOARD_CONDITION_KINDS.EMAIL) return emailReached(store, run, leaf)
  if (leaf.kind === DASHBOARD_CONDITION_KINDS.EVENT) return eventHappened(store, run, leaf, now)
  if (leaf.kind === DASHBOARD_CONDITION_KINDS.AUDIENCE) {
    return leaf.audienceId ? inAudience(store, run, leaf.audienceId) : false
  }
  if (leaf.kind === DASHBOARD_CONDITION_KINDS.SUBSCRIBED) {
    return person.contact?.status === DASHBOARD_CONTACT_STATUSES.SUBSCRIBED
  }
  return false
}

const matched = (results: boolean[], match: DashboardConditionMatch | undefined): boolean =>
  match === DASHBOARD_CONDITION_MATCHES.ANY ? results.some(Boolean) : results.every(Boolean)

export const conditionsHold = async (
  store: DashboardStore,
  conditions: DashboardCondition[],
  match: DashboardConditionMatch | undefined,
  run: DashboardAutomationRunRow,
  person: DashboardRunPerson,
  data: Record<string, unknown>,
  now: number,
): Promise<boolean> => {
  const turned = async (leaf: DashboardConditionLeaf): Promise<boolean> => {
    const held = await leafHolds(store, leaf, run, person, data, now)
    return leaf.not ? !held : held
  }
  const results: boolean[] = []
  for (const condition of conditions) {
    if (condition.kind !== DASHBOARD_CONDITION_KINDS.GROUP) {
      results.push(await turned(condition))
      continue
    }
    const inner = await Promise.all((condition.conditions ?? []).map(turned))
    const held = matched(inner, condition.match)
    results.push(condition.not ? !held : held)
  }
  return matched(results, match)
}

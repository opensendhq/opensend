import {
  DASHBOARD_AUTOMATION_NO_COUNTS,
  DASHBOARD_BACKFILL_STATUSES,
  DASHBOARD_RUN_STATUSES,
  DASHBOARD_STEP_NO_COUNTS,
} from '#api/constants/dashboard-automations'
import { DASHBOARD_COLLECTIONS, DASHBOARD_OBJECTS } from '#api/constants/dashboard-sets'
import { flowIdOf, flowProblems, settingsOf } from '#api/lib/dashboard/automation-flow'
import type {
  automationSummaryView,
  automationVersionSummaryView,
  automationView,
  eventReceiptView,
  eventView,
  runSummaryView,
  runView,
} from '#api/lib/dashboard/automation-schemas'
import { untrackedProblems } from '#api/lib/dashboard/automation-untracked'
import { notFound } from '#api/lib/dashboard/errors'
import { isoOf, isoOrNull } from '#api/lib/dashboard/page'
import type {
  DashboardAutomationCounts,
  DashboardAutomationDefinition,
  DashboardAutomationFlowRow,
  DashboardAutomationProblem,
  DashboardAutomationRow,
  DashboardAutomationRunRow,
  DashboardAutomationStateRow,
  DashboardAutomationStep,
  DashboardEventLogRow,
  DashboardEventRow,
  DashboardStepCounts,
} from '#api/types/interfaces/dashboard-automations'
import type { DashboardContext, DashboardPorts } from '#api/types/interfaces/dashboard'
import type { z } from 'zod'

const atLeastZero = <Counts extends object>(blank: Counts, held: Partial<Counts> | undefined): Counts =>
  Object.fromEntries(
    Object.keys(blank).map((name) => [
      name,
      Math.max(0, Number((held as Record<string, unknown> | undefined)?.[name] ?? 0)),
    ]),
  ) as Counts

export const automationRowOf = async (
  context: DashboardContext,
  id: string,
): Promise<DashboardAutomationRow> => {
  const row = await context.store.get(
    DASHBOARD_COLLECTIONS.AUTOMATIONS,
    context.actor.workspaceId,
    id,
  )
  if (!row) throw notFound(DASHBOARD_OBJECTS.AUTOMATION, id)
  return row
}

export const stateRowOf = (
  context: DashboardContext,
  id: string,
): Promise<DashboardAutomationStateRow | null> =>
  context.store.get(DASHBOARD_COLLECTIONS.AUTOMATION_STATES, context.actor.workspaceId, id)

export const stepsOf = async (
  context: DashboardContext,
  automationId: string,
  version: number,
): Promise<DashboardAutomationStep[]> => {
  const flow = await context.store.get(
    DASHBOARD_COLLECTIONS.AUTOMATION_FLOWS,
    context.actor.workspaceId,
    flowIdOf(automationId, version),
  )
  return flow?.steps ?? []
}

export const automationSummaryOf = (
  row: DashboardAutomationRow,
  state: DashboardAutomationStateRow | null,
): z.input<typeof automationSummaryView> => ({
  object: DASHBOARD_OBJECTS.AUTOMATION,
  id: row.id,
  name: row.name,
  description: row.description,
  status: row.status,
  pausedReason: row.pausedReason,
  pausedDetail: row.pausedDetail,
  trigger: row.trigger,
  settings: settingsOf(row.settings),
  stepCount: row.stepCount,
  version: row.version,
  publishedAt: isoOrNull(row.publishedAt),
  changed: row.changed,
  stats: {
    ...atLeastZero<DashboardAutomationCounts>(DASHBOARD_AUTOMATION_NO_COUNTS, state ?? undefined),
    lastRunAt: isoOrNull(state?.lastRunAt ?? null),
  },
  createdAt: isoOf(row.createdAt),
  updatedAt: isoOf(row.updatedAt),
})

const problemsOf = (
  definition: DashboardAutomationDefinition,
  { untracked }: DashboardPorts,
): DashboardAutomationProblem[] => [
  ...flowProblems(definition),
  ...untrackedProblems(definition, untracked),
]

export const automationViewOf = (
  { ports }: DashboardContext,
  row: DashboardAutomationRow,
  steps: DashboardAutomationStep[],
  state: DashboardAutomationStateRow | null,
): z.input<typeof automationView> => ({
  ...automationSummaryOf(row, state),
  steps,
  problems: problemsOf({ trigger: row.trigger, settings: settingsOf(row.settings), steps }, ports),
  stepStats: steps.map((step) => ({
    id: step.id,
    ...atLeastZero<DashboardStepCounts>(DASHBOARD_STEP_NO_COUNTS, state?.steps[step.id]),
  })),
  backfill: state?.backfill
    ? {
        status:
          state.backfill.finishedAt === null
            ? DASHBOARD_BACKFILL_STATUSES.RUNNING
            : DASHBOARD_BACKFILL_STATUSES.DONE,
        checked: state.backfill.checked,
        entered: state.backfill.entered,
        total: state.backfill.total,
        startedAt: isoOf(state.backfill.startedAt),
        finishedAt: isoOrNull(state.backfill.finishedAt),
      }
    : null,
})

export const automationVersionSummaryOf = (
  row: DashboardAutomationRow,
  flow: DashboardAutomationFlowRow,
): z.input<typeof automationVersionSummaryView> => ({
  object: DASHBOARD_OBJECTS.AUTOMATION_VERSION,
  automationId: row.id,
  version: flow.version,
  stepCount: flow.steps.length,
  trigger: flow.trigger ?? null,
  settings: flow.settings ? settingsOf(flow.settings) : null,
  live: row.live !== null && flow.version === row.version,
  publishedAt: isoOrNull(flow.publishedAt ?? null),
})

export const runSummaryOf = (row: DashboardAutomationRunRow): z.input<typeof runSummaryView> => ({
  object: DASHBOARD_OBJECTS.AUTOMATION_RUN,
  id: row.id,
  automationId: row.automationId,
  version: row.version,
  email: row.email,
  contactId: row.contactId,
  status: row.status,
  stepId: row.stepId,
  source: row.source,
  test: row.test,
  reason: row.reason,
  detail: row.detail,
  wakeAt: row.status === DASHBOARD_RUN_STATUSES.WAITING ? isoOrNull(row.dueAt) : null,
  startedAt: isoOf(row.createdAt),
  finishedAt: isoOrNull(row.finishedAt),
})

export const runViewOf = (row: DashboardAutomationRunRow): z.input<typeof runView> => ({
  ...runSummaryOf(row),
  data: row.data,
  steps: row.log.map((entry) => ({ ...entry, at: isoOf(entry.at) })),
})

export const eventViewOf = (row: DashboardEventRow): z.input<typeof eventView> => ({
  object: DASHBOARD_OBJECTS.EVENT,
  id: row.id,
  name: row.name,
  schema: row.schema,
  received: row.received,
  lastReceivedAt: isoOrNull(row.lastReceivedAt),
  createdAt: isoOf(row.createdAt),
})

export const receiptViewOf = (row: DashboardEventLogRow): z.input<typeof eventReceiptView> => ({
  object: DASHBOARD_OBJECTS.EVENT_RECEIPT,
  id: row.id,
  name: row.name,
  email: row.email,
  contactId: row.contactId,
  data: row.data,
  started: row.started,
  resumed: row.resumed,
  exited: row.exited,
  createdAt: isoOf(row.createdAt),
})

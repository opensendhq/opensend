import {
  DASHBOARD_LIVE_RUN_STATUSES,
  DASHBOARD_RUN_REASONS,
  DASHBOARD_RUN_STATUSES,
} from '#api/constants/dashboard-automations'
import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { begun } from '#api/lib/dashboard/ask-once'
import { advanceRun, endedAsItIs, retriedRun } from '#api/lib/dashboard/automation-engine'
import { runSummaryView, runView } from '#api/lib/dashboard/automation-schemas'
import {
  automationOf,
  automationSession,
  flushCounts,
  holdAutomation,
} from '#api/lib/dashboard/automation-session'
import {
  automationRowOf,
  runSummaryOf,
  runViewOf,
} from '#api/lib/dashboard/automation-views'
import { notFound, refused } from '#api/lib/dashboard/errors'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { pageOf } from '#api/lib/dashboard/page'
import { byId, dashboardId, listOf, pageInput } from '#api/lib/dashboard/schemas'
import type { DashboardAutomationRunRow } from '#api/types/interfaces/dashboard-automations'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'

const inAutomation = z.object({
  automationId: dashboardId.describe('The id of the automation.'),
})

export const runListInput = pageInput.merge(inAutomation).extend({
  status: z
    .nativeEnum({ ...DASHBOARD_RUN_STATUSES })
    .optional()
    .describe(
      'Only runs in this state: `running`, `waiting`, `completed`, `exited`, `failed` or `canceled`.',
    ),
})

export const runInput = byId.merge(inAutomation)

const runRowOf = async (
  context: DashboardContext,
  automationId: string,
  id: string,
): Promise<DashboardAutomationRunRow> => {
  const row = await context.store.get(
    DASHBOARD_COLLECTIONS.AUTOMATION_RUNS,
    context.actor.workspaceId,
    id,
  )
  if (!row || row.automationId !== automationId) {
    throw notFound(DASHBOARD_OBJECTS.AUTOMATION_RUN, id)
  }
  return row
}

export const listRuns = async (context: DashboardContext, input: z.output<typeof runListInput>) => {
  const page = begun(
    pageOf(
      context,
      DASHBOARD_COLLECTIONS.AUTOMATION_RUNS,
      input,
      { automationId: input.automationId, status: input.status },
      runSummaryOf,
    ),
  )
  await automationRowOf(context, input.automationId)
  return page
}

export const getRun = async (context: DashboardContext, input: z.output<typeof runInput>) =>
  runViewOf(await runRowOf(context, input.automationId, input.id))

export const cancelRun = async (context: DashboardContext, input: z.output<typeof runInput>) => {
  const session = automationSession(context.store, context.ports, context.defer)
  const held = begun(automationOf(session, context.actor.workspaceId, input.automationId))
  const run = await runRowOf(context, input.automationId, input.id)
  if (!DASHBOARD_LIVE_RUN_STATUSES.includes(run.status)) {
    throw refused(DASHBOARD_REFUSALS.RUN_ENDED)
  }
  const ended = await endedAsItIs(session, await held, run, DASHBOARD_RUN_REASONS.CANCELED)
  await flushCounts(session)
  return runViewOf(ended)
}

export const retryRun = async (context: DashboardContext, input: z.output<typeof runInput>) => {
  const held = begun(runRowOf(context, input.automationId, input.id))
  const automation = await automationRowOf(context, input.automationId)
  const run = await held
  const session = automationSession(context.store, context.ports, context.defer)
  holdAutomation(session, automation)
  const live = await retriedRun(session, automation, run)
  if (!live) throw refused(DASHBOARD_REFUSALS.RUN_NOT_FAILED)
  const advanced = await advanceRun(session, live)
  await flushCounts(session)
  return runViewOf(advanced)
}

export const runsList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.RUNS,
  call: DASHBOARD_CALLS.LIST,
  title: 'List runs',
  description:
    'The runs of one automation, newest first: one for each time a person went through it, by status and address.',
  ask: 'Who is waiting in the welcome series?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.AUTOMATIONS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_RUNS },
  input: runListInput,
  output: listOf(runSummaryView),
  sample: { automationId: 'auto_welcome', status: DASHBOARD_RUN_STATUSES.WAITING },
  run: listRuns,
})

export const runsGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.RUNS,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve run',
  description: 'One run with the data that started it and what each step did.',
  ask: 'What happened to run_01 in the welcome series?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.AUTOMATIONS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_RUN },
  input: runInput,
  output: runView,
  sample: { automationId: 'auto_welcome', id: 'run_01' },
  run: getRun,
})

export const runsCancel = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.RUNS,
  call: DASHBOARD_CALLS.CANCEL,
  title: 'Cancel run',
  description: 'Takes one person out of an automation. Emails already sent are not recalled.',
  ask: 'Take run_02 out of the welcome series.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.AUTOMATIONS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_RUN_CANCEL },
  input: runInput,
  output: runView,
  sample: { automationId: 'auto_welcome', id: 'run_02' },
  run: cancelRun,
})

export const runsRetry = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.RUNS,
  call: DASHBOARD_CALLS.RETRY,
  title: 'Retry run',
  description:
    'Lets a run that failed go on from the step it failed at, on the version it entered with. An email it failed to send is really sent this time. It is refused for a test run, and for a run that did not fail at one of its steps.',
  ask: 'Try run_03 of the receipt automation again.',
  effect: DASHBOARD_EFFECTS.SEND,
  scope: DASHBOARD_SCOPES.AUTOMATIONS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_RUN_RETRY },
  input: runInput,
  output: runView,
  sample: { automationId: 'auto_receipt', id: 'run_03' },
  run: retryRun,
})

import {
  DASHBOARD_AI_CALLS_PER_TICK,
  DASHBOARD_AUTOMATIONS_PER_TICK,
  DASHBOARD_AUTOMATION_DEPTH_MAX,
  DASHBOARD_AUTOMATION_LOG_SCOPE,
  DASHBOARD_AUTOMATION_PAUSE_REASONS,
  DASHBOARD_AUTOMATION_REENTRIES,
  DASHBOARD_AUTOMATION_RESUMED,
  DASHBOARD_AUTOMATION_STATUSES,
  DASHBOARD_AUTOMATION_STEP_KINDS,
  DASHBOARD_BUILT_ON_STEPS,
  DASHBOARD_CAP_SCOPES,
  DASHBOARD_AUTOMATION_TRIGGER_KINDS,
  DASHBOARD_BACKFILL_EVENTS,
  DASHBOARD_EMAIL_STEP_COUNTERS,
  DASHBOARD_EMAIL_SYSTEM_EVENTS,
  DASHBOARD_HOOK_ENTERED,
  DASHBOARD_HOOK_FINISHED,
  DASHBOARD_LIVE_RUN_STATUSES,
  DASHBOARD_OUTCOME_COUNTERS,
  DASHBOARD_PAUSE_MODES,
  DASHBOARD_RUNS_ADVANCED_MS,
  DASHBOARD_RUNS_ADVANCED_WORK,
  DASHBOARD_RUNS_PER_TICK,
  DASHBOARD_RUN_ACTIVE_FIELD,
  DASHBOARD_RUN_CRASHED,
  DASHBOARD_RUN_END_COUNTERS,
  DASHBOARD_RUN_END_DETAILS,
  DASHBOARD_RUN_END_STATUS,
  DASHBOARD_RUN_INLINE_MAX,
  DASHBOARD_RUN_LANES,
  DASHBOARD_RUN_LEASE_MS,
  DASHBOARD_RUN_LOG_MAX,
  DASHBOARD_RUN_PARKED_FIELD,
  DASHBOARD_RUN_REASONS,
  DASHBOARD_RUN_RETRIED,
  DASHBOARD_RUN_PATIENT_MS,
  DASHBOARD_RUN_PATIENT_TRIES,
  DASHBOARD_RUN_RETRY_MS,
  DASHBOARD_RUN_SOURCES,
  DASHBOARD_RUN_STATUSES,
  DASHBOARD_RUN_STEPS_MAX,
  DASHBOARD_RUN_STEP_SEPARATOR,
  DASHBOARD_RUN_TICK_MS,
  DASHBOARD_RUN_UNFINISHED,
  DASHBOARD_RUN_WAIT_FIELD,
  DASHBOARD_SANDBOX_SIGNAL_DEPTH,
  DASHBOARD_SIDE_EFFECT_STEPS,
  DASHBOARD_STEP_DETAIL_MAX,
  DASHBOARD_STEP_GONE,
  DASHBOARD_STEP_MOVES,
  DASHBOARD_STEP_OUTCOMES,
  DASHBOARD_SWEEP_CHUNK,
  DASHBOARD_SWEEP_LANES,
  DASHBOARD_SWEEP_TICK_MS,
  DASHBOARD_SYSTEM_EVENTS,
  dashboardEntryId,
  dashboardHookEventId,
} from '#api/constants/dashboard-automations'
import {
  DASHBOARD_DAY_KEY_LENGTH,
  DASHBOARD_DAY_MS,
  DASHBOARD_PAUSED_REASON_FIELD,
  DASHBOARD_ROW_WRITE_TRIES,
} from '#api/constants/dashboard'
import { DASHBOARD_SENDING_LIMITS } from '#api/constants/dashboard-plans'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_CONTACT_STATUSES,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_MODES,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_SQL_FIND_MAX } from '#api/constants/dashboard-sql'
import { DASHBOARD_TEXT_RUN_WAIT_MS } from '#api/constants/dashboard-text'
import { chainCounted, chainRoomOf } from '#api/lib/dashboard/automation-chains'
import {
  reachedAtOnce,
  settingsOf,
  stepTitleOf,
  stepsById,
} from '#api/lib/dashboard/automation-flow'
import {
  automationOf,
  automationSession,
  blankState,
  countRun,
  countStep,
  flowOf,
  flushCounts,
  forgetAutomation,
  roomIsSpent,
  runRoomTaken,
  stampRun,
  tellHooks,
} from '#api/lib/dashboard/automation-session'
import { stepResult } from '#api/lib/dashboard/automation-steps'
import { eventReceived } from '#api/lib/dashboard/event-rows'
import { emailRoomOf, limitLookAt, workspaceStored } from '#api/lib/dashboard/plan-usage'
import {
  contactZoneOf,
  dateMomentOf,
  dayKeyOf,
  dayNumberOf,
  nextClockTime,
  nextFireOf,
  sameMonthDay,
  sweepZoneOf,
} from '#api/lib/dashboard/automation-time'
import {
  conditionsHold,
  failedTriesOf,
  parkKeyOf,
  personKeyOf,
  waitKeyOf,
} from '#api/lib/dashboard/automation-values'
import { afterwards } from '#api/lib/dashboard/afterwards'
import { begun } from '#api/lib/dashboard/ask-once'
import { contactByEmail, membersOf } from '#api/lib/dashboard/contact-rows'
import { isoOf } from '#api/lib/dashboard/page'
import { gatheredFrom } from '#api/lib/dashboard/row-pages'
import { sandboxOutcomeOf } from '#api/lib/dashboard/sandbox'
import { handBack, takeTurns } from '#api/lib/dashboard/turns'
import { createLog } from '#api/lib/log'
import type {
  DashboardAutomationListener,
  DashboardAutomationRow,
  DashboardAutomationRunRow,
  DashboardAutomationSession,
  DashboardAutomationStateRow,
  DashboardAutomationStep,
  DashboardAutomationTrigger,
  DashboardRunPerson,
  DashboardRunSeed,
  DashboardRunStepRow,
  DashboardSignal,
  DashboardSignalAhead,
  DashboardSignalEar,
  DashboardSignalHeard,
  DashboardSignalResult,
  DashboardStepResult,
  DashboardTickReport,
  DashboardZonedSweep,
} from '#api/types/interfaces/dashboard-automations'
import type {
  DashboardContactRow,
  DashboardEmailRow,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardRunReason,
  DashboardRunStatus,
  DashboardRunWalk,
} from '#api/types/types/dashboard-automations'
import type {
  DashboardContactStatus,
  DashboardEmailStatus,
} from '#api/types/types/dashboard-sets'
import type { DashboardMembersPage } from '#api/types/interfaces/dashboard-people'
import type { DashboardFieldValue, DashboardLimitId } from '#api/types/types/dashboard'

const log = createLog(DASHBOARD_AUTOMATION_LOG_SCOPE)

export const entryIdOf = (automationId: string, email: string): string =>
  dashboardEntryId(automationId, email)

const personOf = async (
  session: DashboardAutomationSession,
  run: DashboardAutomationRunRow,
): Promise<DashboardRunPerson> => ({
  email: run.email,
  contact: run.contactId
    ? await session.store.get(DASHBOARD_COLLECTIONS.CONTACTS, run.workspaceId, run.contactId)
    : null,
})

const hookDataOf = (
  automation: DashboardAutomationRow | null,
  run: DashboardAutomationRunRow,
): Record<string, unknown> => ({
  automationId: run.automationId,
  automation: automation?.name ?? '',
  runId: run.id,
  email: run.email,
  contactId: run.contactId,
  source: run.source,
  status: run.status,
  reason: run.reason,
})

export const blankRun = (
  seed: DashboardRunSeed,
  id: string,
  stepId: string | null,
  now: number,
): DashboardAutomationRunRow => ({
  id,
  workspaceId: seed.automation.workspaceId,
  createdAt: now,
  updatedAt: now,
  automationId: seed.automation.id,
  version: seed.automation.version,
  email: seed.email,
  contactId: seed.contactId,
  status: DASHBOARD_RUN_STATUSES.RUNNING,
  stepId,
  dueAt: null,
  waitingSince: null,
  waitKey: null,
  matched: false,
  parked: null,
  activeKey: null,
  entryId: null,
  source: seed.source,
  data: seed.data,
  waited: {},
  depth: seed.depth,
  test: false,
  attempts: 0,
  reason: null,
  detail: '',
  finishedAt: null,
  log: [],
  loops: {},
  visits: {},
})

const entryClaimed = async (
  session: DashboardAutomationSession,
  seed: DashboardRunSeed,
  runId: string,
  now: number,
): Promise<string | null | false> => {
  const { store } = session
  const { automation, email } = seed
  const rule = automation.live?.settings.reentry
  if (rule === DASHBOARD_AUTOMATION_REENTRIES.ALWAYS) return null
  const id = entryIdOf(automation.id, email)
  const marker = {
    id,
    workspaceId: automation.workspaceId,
    createdAt: now,
    updatedAt: now,
    automationId: automation.id,
    email,
    runId,
    freeAt: null,
  }
  const collection = DASHBOARD_COLLECTIONS.AUTOMATION_ENTRIES
  if (await store.insert(collection, marker)) return id
  const held = await store.get(collection, automation.workspaceId, id)
  const free =
    rule === DASHBOARD_AUTOMATION_REENTRIES.AFTER_EXIT &&
    held !== null &&
    held.freeAt !== null &&
    held.freeAt <= now
  if (!free) return false
  if (!(await store.remove(collection, automation.workspaceId, id))) return false
  return (await store.insert(collection, marker)) ? id : false
}

const runEntered = async (
  session: DashboardAutomationSession,
  seed: DashboardRunSeed,
  first: DashboardAutomationStep,
): Promise<DashboardAutomationRunRow | null> => {
  const { store, ports } = session
  const { automation } = seed
  const { workspaceId } = automation
  const now = ports.now()
  const id = ports.id(DASHBOARD_ID_PREFIXES.RUN)
  const entryId = await entryClaimed(session, seed, id, now)
  if (entryId === false) return null
  const later = seed.startAt !== undefined && seed.startAt > now
  const inline = !later && session.inline < DASHBOARD_RUN_INLINE_MAX
  if (inline) session.inline += 1
  const run = await store.put(DASHBOARD_COLLECTIONS.AUTOMATION_RUNS, {
    ...blankRun(seed, id, first.id, now),
    ...(later ? { status: DASHBOARD_RUN_STATUSES.WAITING } : {}),
    dueAt: later ? (seed.startAt ?? now) : inline ? now + DASHBOARD_RUN_LEASE_MS : now,
    activeKey: personKeyOf(workspaceId, seed.email),
    entryId,
  })
  countRun(session, workspaceId, automation.id, 'entered', 1)
  countRun(session, workspaceId, automation.id, 'active', 1)
  stampRun(session, workspaceId, automation.id, now)
  await tellHooks(
    session,
    workspaceId,
    DASHBOARD_WEBHOOK_EVENTS.AUTOMATION_ENTERED,
    dashboardHookEventId(run.id, DASHBOARD_HOOK_ENTERED),
    hookDataOf(automation, run),
  )
  return run
}

export const enterRun = async (
  session: DashboardAutomationSession,
  seed: DashboardRunSeed,
): Promise<DashboardAutomationRunRow | null> => {
  const { automation, data } = seed
  const { workspaceId } = automation
  if (!automation.live) return null
  const flow = await flowOf(session, workspaceId, automation.id, automation.version)
  const [first] = flow?.steps ?? []
  if (!first) return null
  const given = await runRoomTaken(session, workspaceId, data)
  if (!given) return null
  try {
    return await runEntered(session, seed, first)
  } finally {
    given()
  }
}

const runKept = (
  store: DashboardStore,
  run: DashboardAutomationRunRow,
  still: Record<string, DashboardFieldValue> = {},
): Promise<DashboardAutomationRunRow | null> =>
  run.test
    ? store.put(DASHBOARD_COLLECTIONS.AUTOMATION_RUNS, run)
    : store.replace(DASHBOARD_COLLECTIONS.AUTOMATION_RUNS, run, {
        ...DASHBOARD_RUN_UNFINISHED,
        ...still,
      })

const runNow = async (
  store: DashboardStore,
  run: DashboardAutomationRunRow,
): Promise<DashboardAutomationRunRow> =>
  (await store.get(DASHBOARD_COLLECTIONS.AUTOMATION_RUNS, run.workspaceId, run.id)) ?? run

const runWritten = async (
  store: DashboardStore,
  run: DashboardAutomationRunRow,
): Promise<DashboardAutomationRunRow> => (await runKept(store, run)) ?? runNow(store, run)

const endedWithLog = async (
  store: DashboardStore,
  run: DashboardAutomationRunRow,
): Promise<DashboardAutomationRunRow> => {
  const ended = await runNow(store, run)
  const { status, finishedAt } = ended
  const last = run.log.at(-1)
  if (!last || run.test || finishedAt === null) return ended
  const told = ended.log.some(({ id, at }) => at > last.at || (id === last.id && at === last.at))
  if (told) return ended
  const whole = { ...ended, log: run.log }
  const when = { status, finishedAt }
  return (await store.replace(DASHBOARD_COLLECTIONS.AUTOMATION_RUNS, whole, when)) ?? ended
}

const entryFreed = async (
  session: DashboardAutomationSession,
  automation: DashboardAutomationRow | null,
  run: DashboardAutomationRunRow,
  now: number,
): Promise<void> => {
  if (!run.entryId) return
  const settings = automation?.live?.settings
  const collection = DASHBOARD_COLLECTIONS.AUTOMATION_ENTRIES
  if (settings?.reentry === DASHBOARD_AUTOMATION_REENTRIES.ONCE) return
  const wait = (settings?.reentryAfterDays ?? 0) * DASHBOARD_DAY_MS
  if (settings?.reentry === DASHBOARD_AUTOMATION_REENTRIES.AFTER_EXIT && wait > 0) {
    await session.store.adjust(collection, run.workspaceId, run.entryId, {
      at: now,
      set: { freeAt: now + wait },
    })
    return
  }
  await session.store.remove(collection, run.workspaceId, run.entryId)
}

const finishedPartOf = (run: DashboardAutomationRunRow): string => {
  const failures = failedTriesOf(run)
  const earlier =
    run.log.at(-1)?.outcome === DASHBOARD_STEP_OUTCOMES.FAILED ? failures - 1 : failures
  return earlier > 0
    ? [DASHBOARD_HOOK_FINISHED, earlier].join(DASHBOARD_RUN_STEP_SEPARATOR)
    : DASHBOARD_HOOK_FINISHED
}

export const finishRun = async (
  session: DashboardAutomationSession,
  automation: DashboardAutomationRow | null,
  run: DashboardAutomationRunRow,
  status: DashboardRunStatus,
  reason: DashboardRunReason | null,
  detail: string,
  still?: Record<string, DashboardFieldValue>,
): Promise<DashboardAutomationRunRow> => {
  const { store, ports } = session
  const now = ports.now()
  const waitedAt =
    run.status === DASHBOARD_RUN_STATUSES.WAITING && run.waitingSince !== null ? run.stepId : null
  const over = {
    ...run,
    updatedAt: now,
    status,
    reason,
    detail: detail.slice(0, DASHBOARD_STEP_DETAIL_MAX),
    stepId: null,
    dueAt: null,
    waitingSince: null,
    waitKey: null,
    matched: false,
    parked: null,
    activeKey: null,
    finishedAt: now,
  }
  const ended = await runKept(store, over, still)
  if (!ended) return endedWithLog(store, run)
  if (run.test) return ended
  const counter = DASHBOARD_RUN_END_COUNTERS[status]
  countRun(session, run.workspaceId, run.automationId, 'active', -1)
  if (counter) countRun(session, run.workspaceId, run.automationId, counter, 1)
  if (waitedAt) countStep(session, run.workspaceId, run.automationId, waitedAt, 'here', -1)
  await Promise.all([
    entryFreed(session, automation, run, now),
    tellHooks(
      session,
      run.workspaceId,
      DASHBOARD_WEBHOOK_EVENTS.AUTOMATION_FINISHED,
      dashboardHookEventId(run.id, finishedPartOf(run)),
      hookDataOf(automation, ended),
    ),
  ])
  return ended
}

export const endedFor = (
  session: DashboardAutomationSession,
  automation: DashboardAutomationRow | null,
  run: DashboardAutomationRunRow,
  reason: DashboardRunReason,
  still?: Record<string, DashboardFieldValue>,
): Promise<DashboardAutomationRunRow> =>
  finishRun(
    session,
    automation,
    run,
    DASHBOARD_RUN_END_STATUS[reason],
    reason,
    DASHBOARD_RUN_END_DETAILS[reason],
    still,
  )

export const endedAsItIs = async (
  session: DashboardAutomationSession,
  automation: DashboardAutomationRow | null,
  read: DashboardAutomationRunRow,
  reason: DashboardRunReason,
): Promise<DashboardAutomationRunRow> => {
  let run = read
  for (let tries = DASHBOARD_ROW_WRITE_TRIES; tries > 0; tries -= 1) {
    const { status, updatedAt } = run
    const still = tries > 1 ? { status, updatedAt } : undefined
    run = await endedFor(session, automation, run, reason, still)
    if (!DASHBOARD_LIVE_RUN_STATUSES.includes(run.status)) return run
  }
  return run
}

const parkedRun = (
  session: DashboardAutomationSession,
  run: DashboardAutomationRunRow,
): Promise<DashboardAutomationRunRow> =>
  runWritten(session.store, {
    ...run,
    updatedAt: session.ports.now(),
    dueAt: null,
    parked: parkKeyOf(run.workspaceId, run.automationId),
  })

const waitedForLimit = async (
  session: DashboardAutomationSession,
  run: DashboardAutomationRunRow,
  limitId: DashboardLimitId,
): Promise<void> => {
  const { store, ports } = session
  const { workspaceId, automationId } = run
  const now = ports.now()
  const workspace = await workspaceStored(store, now, workspaceId)
  await store.adjust(
    DASHBOARD_COLLECTIONS.AUTOMATION_STATES,
    workspaceId,
    automationId,
    { at: now, set: { limitId, dueAt: workspace ? limitLookAt(workspace, now) : now } },
    blankState(workspaceId, automationId, now),
  )
}

const loggedStep = (
  entries: DashboardRunStepRow[],
  step: DashboardAutomationStep,
  result: DashboardStepResult,
  now: number,
): DashboardRunStepRow[] => {
  const entry: DashboardRunStepRow = {
    id: step.id,
    kind: step.kind,
    name: stepTitleOf(step),
    outcome: result.outcome,
    detail: result.detail.slice(0, DASHBOARD_STEP_DETAIL_MAX),
    emailId: result.emailId ?? null,
    at: now,
  }
  const last = entries.at(-1)
  const kept =
    last?.id === step.id && last.outcome === DASHBOARD_STEP_OUTCOMES.WAITING
      ? entries.slice(0, -1)
      : entries
  return [...kept, entry].slice(-DASHBOARD_RUN_LOG_MAX)
}

const failedAt = async (
  session: DashboardAutomationSession,
  run: DashboardAutomationRunRow,
  detail: string,
): Promise<DashboardAutomationRunRow> => {
  const flow = run.stepId
    ? await flowOf(session, run.workspaceId, run.automationId, run.version)
    : null
  const step = flow?.steps.find((candidate) => candidate.id === run.stepId)
  if (!step) return run
  if (!run.test) countStep(session, run.workspaceId, run.automationId, step.id, 'failed', 1)
  return {
    ...run,
    log: loggedStep(
      run.log,
      step,
      { move: DASHBOARD_STEP_MOVES.END, outcome: DASHBOARD_STEP_OUTCOMES.FAILED, detail },
      session.ports.now(),
    ),
  }
}

const entryRetaken = async (
  session: DashboardAutomationSession,
  automation: DashboardAutomationRow,
  run: DashboardAutomationRunRow,
  now: number,
): Promise<string | null> => {
  const { store } = session
  const collection = DASHBOARD_COLLECTIONS.AUTOMATION_ENTRIES
  if (!run.entryId) return null
  if (automation.live?.settings.reentry === DASHBOARD_AUTOMATION_REENTRIES.ALWAYS) return null
  const marker = {
    id: run.entryId,
    workspaceId: run.workspaceId,
    createdAt: now,
    updatedAt: now,
    automationId: run.automationId,
    email: run.email,
    runId: run.id,
    freeAt: null,
  }
  if (await store.insert(collection, marker)) return run.entryId
  const held = await store.get(collection, run.workspaceId, run.entryId)
  if (held?.runId !== run.id) return null
  await store.adjust(collection, run.workspaceId, run.entryId, { at: now, set: { freeAt: null } })
  return run.entryId
}

export const retriedRun = async (
  session: DashboardAutomationSession,
  automation: DashboardAutomationRow,
  run: DashboardAutomationRunRow,
): Promise<DashboardAutomationRunRow | null> => {
  const last = run.log.at(-1)
  if (run.test || run.status !== DASHBOARD_RUN_STATUSES.FAILED) return null
  if (last?.outcome !== DASHBOARD_STEP_OUTCOMES.FAILED) return null
  const { store, ports } = session
  const { workspaceId, automationId } = run
  const flow = await flowOf(session, workspaceId, automationId, run.version)
  const step = flow?.steps.find((candidate) => candidate.id === last.id)
  if (!step) return null
  const now = ports.now()
  const entryId = await entryRetaken(session, automation, run, now)
  const inline = session.inline < DASHBOARD_RUN_INLINE_MAX
  if (inline) session.inline += 1
  const live = await store.replace(
    DASHBOARD_COLLECTIONS.AUTOMATION_RUNS,
    {
      ...run,
      updatedAt: now,
      status: DASHBOARD_RUN_STATUSES.RUNNING,
      stepId: step.id,
      reason: null,
      detail: '',
      finishedAt: null,
      attempts: 0,
      dueAt: inline ? now + DASHBOARD_RUN_LEASE_MS : now,
      activeKey: personKeyOf(workspaceId, run.email),
      entryId,
      log: loggedStep(
        run.log,
        step,
        {
          move: DASHBOARD_STEP_MOVES.WAIT,
          outcome: DASHBOARD_STEP_OUTCOMES.WAITING,
          detail: DASHBOARD_RUN_RETRIED,
        },
        now,
      ),
    },
    { status: run.status, finishedAt: run.finishedAt },
  )
  if (!live) return null
  countRun(session, workspaceId, automationId, 'active', 1)
  countRun(session, workspaceId, automationId, 'failed', -1)
  countStep(session, workspaceId, automationId, step.id, 'failed', -1)
  countStep(session, workspaceId, automationId, step.id, 'entered', -1)
  return live
}

const waitsToSend = ({ log: entries, stepId }: DashboardAutomationRunRow): boolean => {
  const last = entries.at(-1)
  return (
    last?.id === stepId &&
    last.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL &&
    last.outcome === DASHBOARD_STEP_OUTCOMES.WAITING &&
    last.detail !== DASHBOARD_RUN_RETRIED
  )
}

const retryPauseOf = (run: DashboardAutomationRunRow, patient = false): number | null => {
  const { attempts } = run
  const pause = DASHBOARD_RUN_RETRY_MS[attempts]
  if (pause !== undefined) return pause
  const goesOn = attempts < DASHBOARD_RUN_PATIENT_TRIES && (patient || waitsToSend(run))
  return goesOn ? DASHBOARD_RUN_PATIENT_MS : null
}

const comesBack = (run: DashboardAutomationRunRow, result: DashboardStepResult): boolean =>
  result.move === DASHBOARD_STEP_MOVES.HOLD ||
  (result.move === DASHBOARD_STEP_MOVES.RETRY && retryPauseOf(run, result.patient) !== null)

const stepCounted = (
  session: DashboardAutomationSession,
  run: DashboardAutomationRunRow,
  step: DashboardAutomationStep,
  result: DashboardStepResult,
  resumed: boolean,
): void => {
  if (run.test) return
  const { workspaceId, automationId } = run
  if (!resumed && !comesBack(run, result)) {
    countStep(session, workspaceId, automationId, step.id, 'entered', 1)
  }
  if (result.move === DASHBOARD_STEP_MOVES.END) {
    if (result.outcome === DASHBOARD_STEP_OUTCOMES.FAILED) {
      countStep(session, workspaceId, automationId, step.id, 'failed', 1)
    } else countStep(session, workspaceId, automationId, step.id, 'done', 1)
    return
  }
  if (result.move !== DASHBOARD_STEP_MOVES.NEXT) return
  if (resumed) countStep(session, workspaceId, automationId, step.id, 'here', -1)
  countStep(session, workspaceId, automationId, step.id, 'done', 1)
  const counter = DASHBOARD_OUTCOME_COUNTERS[result.outcome]
  if (counter) countStep(session, workspaceId, automationId, step.id, counter, 1)
  if (result.outcome === DASHBOARD_STEP_OUTCOMES.SENT) {
    countRun(session, workspaceId, automationId, 'sent', 1)
  }
}

const movedOn = (
  run: DashboardAutomationRunRow,
  result: DashboardStepResult,
  entries: DashboardRunStepRow[],
  now: number,
): DashboardAutomationRunRow => ({
  ...run,
  updatedAt: now,
  status: DASHBOARD_RUN_STATUSES.RUNNING,
  stepId: result.to ?? null,
  waitingSince: null,
  waitKey: null,
  matched: false,
  attempts: 0,
  contactId: result.contactId === undefined ? run.contactId : result.contactId,
  log: entries,
  loops: result.loops ?? run.loops,
  data: result.saved ? { ...run.data, ...result.saved } : run.data,
})

const holdsRun = (step: DashboardAutomationStep): boolean =>
  step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL ||
  step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.ASK_AI ||
  DASHBOARD_SIDE_EFFECT_STEPS.includes(step.kind)

const contactGone = (run: DashboardAutomationRunRow, person: DashboardRunPerson): boolean =>
  Boolean(run.contactId) && !person.contact && !run.test

const visited = (
  run: DashboardAutomationRunRow,
  step: DashboardAutomationStep,
): DashboardAutomationRunRow => ({
  ...run,
  visits: { ...run.visits, [step.id]: (run.visits?.[step.id] ?? 0) + 1 },
})

const waitLeft = (
  store: DashboardStore,
  run: DashboardAutomationRunRow,
  now: number,
): Promise<DashboardAutomationRunRow | null> =>
  runKept(store, { ...run, updatedAt: now, waitKey: null }, { waitKey: run.waitKey })

export const advanceRun = async (
  session: DashboardAutomationSession,
  claimed: DashboardAutomationRunRow,
  draft?: DashboardAutomationStep[],
): Promise<DashboardAutomationRunRow> => {
  const { store, ports } = session
  const { workspaceId, automationId } = claimed
  const [automation, flow, held] = await Promise.all([
    automationOf(session, workspaceId, automationId),
    draft ? null : flowOf(session, workspaceId, automationId, claimed.version),
    personOf(session, claimed),
  ])
  if (!automation) {
    return endedFor(session, null, claimed, DASHBOARD_RUN_REASONS.AUTOMATION_DELETED)
  }
  if (!claimed.test) {
    if (automation.cancelBefore !== null && claimed.createdAt <= automation.cancelBefore) {
      return endedFor(session, automation, claimed, DASHBOARD_RUN_REASONS.AUTOMATION_STOPPED)
    }
    const going =
      automation.status === DASHBOARD_AUTOMATION_STATUSES.ACTIVE ||
      automation.pauseMode === DASHBOARD_PAUSE_MODES.FINISH
    if (!going) return parkedRun(session, claimed)
  }
  const steps = draft ?? flow?.steps ?? []
  const byId = stepsById(steps)
  const settings = settingsOf(
    claimed.test ? automation.settings : (automation.live?.settings ?? automation.settings),
  )
  let run = claimed
  let person = held
  if (contactGone(run, person)) {
    return endedFor(session, automation, run, DASHBOARD_RUN_REASONS.CONTACT_DELETED)
  }
  let budget = run.test ? steps.length + 1 : DASHBOARD_RUN_STEPS_MAX
  while (budget > 0) {
    budget -= 1
    if (run.stepId === null) {
      return finishRun(session, automation, run, DASHBOARD_RUN_STATUSES.COMPLETED, null, '')
    }
    const step = byId.get(run.stepId)
    if (!step) {
      return finishRun(
        session,
        automation,
        run,
        DASHBOARD_RUN_STATUSES.FAILED,
        DASHBOARD_RUN_REASONS.STEP_FAILED,
        DASHBOARD_STEP_GONE,
      )
    }
    const now = ports.now()
    const resumed = run.status === DASHBOARD_RUN_STATUSES.WAITING && run.waitingSince !== null
    const entered = run
    if (!resumed) run = visited(run, step)
    const result = await stepResult({ session, automation, settings, run, step, person, now }, resumed)
    const timedOut = resumed && run.waitKey !== null && result.move !== DASHBOARD_STEP_MOVES.WAIT
    if (timedOut && !(await waitLeft(store, run, now))) return runNow(store, run)
    stepCounted(session, run, step, result, resumed)
    const entries = loggedStep(run.log, step, result, now)
    if (result.move === DASHBOARD_STEP_MOVES.WAIT) {
      const waits = await runKept(store, {
        ...run,
        updatedAt: now,
        status: DASHBOARD_RUN_STATUSES.WAITING,
        waitingSince: run.waitingSince ?? now,
        dueAt: result.until ?? now,
        waitKey: result.waitKey ?? null,
        matched: false,
        log: entries,
      })
      if (!waits) return runNow(store, run)
      if (!resumed && !run.test) countStep(session, workspaceId, automationId, step.id, 'here', 1)
      return waits
    }
    if (result.move === DASHBOARD_STEP_MOVES.RETRY) {
      const wait = retryPauseOf(run, result.patient)
      if (wait === null) {
        if (!run.test) countStep(session, workspaceId, automationId, step.id, 'failed', 1)
        return finishRun(
          session,
          automation,
          { ...run, log: entries },
          DASHBOARD_RUN_STATUSES.FAILED,
          result.reason ?? DASHBOARD_RUN_REASONS.SEND_REFUSED,
          result.detail,
        )
      }
      return runWritten(store, {
        ...entered,
        updatedAt: now,
        attempts: entered.attempts + 1,
        dueAt: now + wait,
        waitKey: null,
        log: result.patient
          ? loggedStep(
              entered.log,
              step,
              { ...result, outcome: DASHBOARD_STEP_OUTCOMES.WAITING },
              now,
            )
          : entered.log,
      })
    }
    if (result.move === DASHBOARD_STEP_MOVES.HOLD) {
      const held = await store.amend(DASHBOARD_COLLECTIONS.AUTOMATIONS, workspaceId, automationId, {
        at: now,
        when: result.limitId ? { status: DASHBOARD_AUTOMATION_STATUSES.ACTIVE } : {},
        set: {
          status: DASHBOARD_AUTOMATION_STATUSES.PAUSED,
          pauseMode: DASHBOARD_PAUSE_MODES.HOLD,
          pausedReason: result.pause ?? DASHBOARD_AUTOMATION_PAUSE_REASONS.MANUAL,
          pausedDetail: result.detail,
        },
      })
      forgetAutomation(session, workspaceId, automationId)
      if (!held && result.limitId) {
        return runWritten(store, { ...entered, updatedAt: now, dueAt: now })
      }
      if (result.limitId) await waitedForLimit(session, run, result.limitId)
      return parkedRun(session, entered)
    }
    if (result.move === DASHBOARD_STEP_MOVES.END) {
      const reason = result.reason ?? null
      return finishRun(
        session,
        automation,
        { ...run, log: entries },
        result.status ?? DASHBOARD_RUN_STATUSES.COMPLETED,
        reason,
        result.detail || (reason ? DASHBOARD_RUN_END_DETAILS[reason] : ''),
      )
    }
    run = movedOn(run, result, entries, now)
    const acted = holdsRun(step)
    const goesOn = run.stepId !== null || Boolean(result.signals?.length)
    const [kept, known] = await Promise.all([
      acted && goesOn && !run.test ? runKept(store, run) : run,
      acted || result.contactId !== undefined ? personOf(session, run) : person,
    ])
    if (!kept) return endedWithLog(store, run)
    person = known
    if (contactGone(run, person)) {
      return endedFor(session, automation, run, DASHBOARD_RUN_REASONS.CONTACT_DELETED)
    }
    if (result.signals?.length) {
      for (const signal of result.signals) {
        const entry = signal.logged ? await eventReceived(store, ports, signal) : null
        const report = await signalled(session, signal)
        if (entry) await store.replace(DASHBOARD_COLLECTIONS.EVENT_LOGS, { ...entry, ...report })
      }
      const fresh = await store.get(DASHBOARD_COLLECTIONS.AUTOMATION_RUNS, workspaceId, run.id)
      if (fresh && !DASHBOARD_LIVE_RUN_STATUSES.includes(fresh.status)) return fresh
    }
  }
  const now = ports.now()
  return runWritten(store, { ...run, updatedAt: now, dueAt: now })
}

const advancedIfDue = async (
  session: DashboardAutomationSession,
  run: DashboardAutomationRunRow,
): Promise<DashboardAutomationRunRow> => {
  const { store } = session
  const held = await store.get(DASHBOARD_COLLECTIONS.AUTOMATION_RUNS, run.workspaceId, run.id)
  return held?.dueAt === run.dueAt ? advanceRun(session, held) : run
}

const crashedRun = async (
  session: DashboardAutomationSession,
  run: DashboardAutomationRunRow,
): Promise<void> => {
  const now = session.ports.now()
  const wait = retryPauseOf(run)
  if (wait === null) {
    const automation = await automationOf(session, run.workspaceId, run.automationId)
    await finishRun(
      session,
      automation,
      await failedAt(session, run, DASHBOARD_RUN_CRASHED),
      DASHBOARD_RUN_STATUSES.FAILED,
      DASHBOARD_RUN_REASONS.STEP_FAILED,
      DASHBOARD_RUN_CRASHED,
    )
    return
  }
  await session.store.amend(DASHBOARD_COLLECTIONS.AUTOMATION_RUNS, run.workspaceId, run.id, {
    at: now,
    when: DASHBOARD_RUN_UNFINISHED,
    add: { attempts: 1 },
    set: { dueAt: now + wait },
  })
}

const safelyAdvanced = async (
  session: DashboardAutomationSession,
  run: DashboardAutomationRunRow,
  walk: DashboardRunWalk = advanceRun,
): Promise<void> => {
  const { workspaceId, id: runId } = run
  try {
    await walk(session, run)
  } catch (error) {
    log.error('run_failed', {
      workspaceId,
      runId,
      error: error instanceof Error ? error.message : String(error),
    })
    await crashedRun(session, run).catch((cause: unknown) => {
      log.error('run_left_to_the_schedule', { workspaceId, runId, cause })
    })
  }
}

const contactFor = (
  session: DashboardAutomationSession,
  signal: DashboardSignal,
): Promise<DashboardContactRow | null> => {
  const { store } = session
  if (signal.contactId) {
    return store.get(DASHBOARD_COLLECTIONS.CONTACTS, signal.workspaceId, signal.contactId)
  }
  return contactByEmail(store, signal.workspaceId, signal.email)
}

const audienceFits = (
  audienceId: string,
  contact: DashboardContactRow | null,
  signal: DashboardSignal,
): boolean =>
  signal.audienceId === null
    ? Boolean(contact?.audienceIds.includes(audienceId))
    : signal.audienceId === audienceId

const startedBy = async (
  session: DashboardAutomationSession,
  automation: DashboardAutomationRow,
  signal: DashboardSignal,
  now: number,
  source: string,
  person: Promise<DashboardContactRow | null> = contactFor(session, signal),
): Promise<DashboardAutomationRunRow | null> => {
  const live = automation.live
  if (!live) return null
  const { trigger, settings } = live
  const contact = await person
  if (trigger.audienceId && !audienceFits(trigger.audienceId, contact, signal)) return null
  const honors =
    settings.respectUnsubscribes && signal.name !== DASHBOARD_SYSTEM_EVENTS.CONTACT_UNSUBSCRIBED
  if (honors && contact?.status === DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED) return null
  const seed: DashboardRunSeed = {
    automation,
    email: signal.email,
    contactId: contact?.id ?? null,
    source,
    data: signal.data,
    depth: signal.depth,
  }
  const passes = await conditionsHold(
    session.store,
    trigger.conditions ?? [],
    trigger.match,
    blankRun(seed, '', null, now),
    { email: signal.email, contact },
    signal.data,
    now,
  )
  return passes ? enterRun(session, seed) : null
}

const wokenBy = async (
  session: DashboardAutomationSession,
  run: DashboardAutomationRunRow,
  signal: DashboardSignal,
  now: number,
): Promise<DashboardAutomationRunRow | null> => {
  const flow = await flowOf(session, run.workspaceId, run.automationId, run.version)
  const step = flow?.steps.find((candidate) => candidate.id === run.stepId)
  const passes = await conditionsHold(
    session.store,
    step?.conditions ?? [],
    step?.match,
    run,
    await personOf(session, run),
    signal.data,
    now,
  )
  if (!passes) return null
  const inline = session.inline < DASHBOARD_RUN_INLINE_MAX
  if (inline) session.inline += 1
  return runKept(
    session.store,
    {
      ...run,
      updatedAt: now,
      matched: true,
      waitKey: null,
      waited: { ...run.waited, [signal.name]: signal.data },
      dueAt: inline ? now + DASHBOARD_RUN_LEASE_MS : now,
    },
    { waitKey: run.waitKey },
  )
}

const startEventOf = ({ status, live }: DashboardAutomationRow): string | null =>
  status === DASHBOARD_AUTOMATION_STATUSES.ACTIVE &&
  live?.trigger.kind === DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT
    ? (live.trigger.event ?? null)
    : null

const listenerOf = (automation: DashboardAutomationRow): DashboardAutomationListener[] => {
  const { id, createdAt, version, live } = automation
  if (!live) return []
  const { settings, waits } = live
  const starts = startEventOf(automation)
  const capScope = settings.frequencyCap?.scope ?? null
  return [{ id, createdAt, version, exitOn: settings.exitOn, waits, starts, capScope }]
}

export const listenersIn = (
  store: DashboardStore,
  workspaceId: string,
): Promise<DashboardAutomationListener[]> =>
  gatheredFrom(store, DASHBOARD_COLLECTIONS.AUTOMATIONS, workspaceId, listenerOf)

const earOf =
  (name: string) =>
  (listener: DashboardAutomationListener): DashboardSignalEar[] => {
    const { id, createdAt, version, exitOn, waits, starts } = listener
    const ear: DashboardSignalEar = {
      id,
      createdAt,
      version,
      exits: exitOn.includes(name),
      waits: waits.includes(name),
      starts: starts === name,
    }
    return ear.exits || ear.waits || ear.starts ? [ear] : []
  }

const automationStored = (
  store: DashboardStore,
  workspaceId: string,
  id: string,
): Promise<DashboardAutomationRow | null> =>
  store.get(DASHBOARD_COLLECTIONS.AUTOMATIONS, workspaceId, id)

const countedByCap =
  (automationId: string) =>
  ({ id, capScope }: DashboardAutomationListener): boolean =>
    capScope !== null && (capScope !== DASHBOARD_CAP_SCOPES.AUTOMATION || id === automationId)

const nextCallBuildsOn = (
  automation: DashboardAutomationRow,
  steps: DashboardAutomationStep[],
  listeners: DashboardAutomationListener[],
): boolean => {
  const { exitOn, reentry, reentryAfterDays } = settingsOf(
    automation.live?.settings ?? automation.settings,
  )
  const entersAgain = reentry === DASHBOARD_AUTOMATION_REENTRIES.AFTER_EXIT && !reentryAfterDays
  const capped = listeners.some(countedByCap(automation.id))
  return reachedAtOnce(steps).some((step) => {
    if (!step) return entersAgain
    if (exitOn.length > 0 && holdsRun(step)) return true
    if (step.kind === DASHBOARD_AUTOMATION_STEP_KINDS.SEND_EMAIL) return capped
    return DASHBOARD_BUILT_ON_STEPS.includes(step.kind)
  })
}

const leasedAt = (run: DashboardAutomationRunRow, now: number): boolean =>
  run.dueAt !== null && run.dueAt > now

const runsHandedBack = async (
  { store, ports }: DashboardAutomationSession,
  runs: DashboardAutomationRunRow[],
): Promise<void> => {
  try {
    await handBack(store, DASHBOARD_COLLECTIONS.AUTOMATION_RUNS, runs, ports.now)
  } catch (cause) {
    log.error('runs_not_handed_back', { runs: runs.length, cause })
  }
}

const readyAdvanced = async (
  session: DashboardAutomationSession,
  ready: DashboardAutomationRunRow[],
  walk?: DashboardRunWalk,
): Promise<void> => {
  const { ports } = session
  const until = ports.now() + DASHBOARD_RUNS_ADVANCED_MS
  for (const [place, run] of ready.entries()) {
    if (ports.now() >= until) return runsHandedBack(session, ready.slice(place))
    await safelyAdvanced(session, run, walk)
  }
}

const heard = async (
  session: DashboardAutomationSession,
  signal: DashboardSignal,
  { listeners, recorded }: DashboardSignalAhead = {},
): Promise<DashboardSignalHeard> => {
  const { store, ports } = session
  const { workspaceId, name, email } = signal
  const now = ports.now()
  const all = await (listeners ?? listenersIn(store, workspaceId))
  const ears = all.flatMap(earOf(name))
  const report: DashboardSignalResult = { started: 0, resumed: 0, exited: 0 }
  const ready: DashboardAutomationRunRow[] = []
  const soon = new Set<string>()
  const listening =
    signal.depth <= DASHBOARD_AUTOMATION_DEPTH_MAX
      ? ears
          .filter((ear) => ear.starts)
          .toSorted((one, other) => other.createdAt - one.createdAt)
      : []
  const chained = signal.depth > 0 && listening.length > 0

  const exits = new Set(ears.filter((ear) => ear.exits).map((ear) => ear.id))
  const runsBy = (field: string, key: string): Promise<DashboardAutomationRunRow[]> =>
    begun(store.findMany(DASHBOARD_COLLECTIONS.AUTOMATION_RUNS, field, key))
  const going =
    exits.size > 0 ? runsBy(DASHBOARD_RUN_ACTIVE_FIELD, personKeyOf(workspaceId, email)) : []
  const waiting = ears.some((ear) => ear.waits)
    ? runsBy(DASHBOARD_RUN_WAIT_FIELD, waitKeyOf(workspaceId, email, name))
    : []
  const [next] = listening
  const starting = next ? begun(automationStored(store, workspaceId, next.id)) : null
  const person = next ? begun(contactFor(session, signal)) : undefined
  if (next) begun(flowOf(session, workspaceId, next.id, next.version))
  await recorded

  for (const run of await going) {
    if (!exits.has(run.automationId)) continue
    const automation = await automationOf(session, workspaceId, run.automationId)
    if (!automation) continue
    await endedAsItIs(session, automation, run, DASHBOARD_RUN_REASONS.GOAL)
    report.exited += 1
  }

  for (const run of await waiting) {
    const woken = await wokenBy(session, run, signal, now)
    if (!woken) continue
    report.resumed += 1
    if (!leasedAt(woken, now)) continue
    ready.push(woken)
    soon.add(woken.id)
  }

  let room = chained
    ? await chainRoomOf(store, ports, workspaceId, email)
    : Number.POSITIVE_INFINITY
  for (const { id } of listening) {
    if (room <= 0) break
    const automation = await (id === next?.id
      ? starting
      : automationStored(store, workspaceId, id))
    if (!automation || startEventOf(automation) !== name) continue
    const run = await startedBy(session, automation, signal, now, signal.name, person)
    if (!run) continue
    room -= 1
    report.started += 1
    if (!leasedAt(run, now)) continue
    ready.push(run)
    const flow = await flowOf(session, workspaceId, id, automation.version)
    if (nextCallBuildsOn(automation, flow?.steps ?? [], all)) soon.add(run.id)
  }
  if (chained && report.started > 0) {
    await chainCounted(store, ports, workspaceId, email, report.started)
  }
  return { report, ready, soon }
}

const walkedSoon = async (
  session: DashboardAutomationSession,
  { ready, soon }: DashboardSignalHeard,
): Promise<DashboardAutomationRunRow[]> => {
  await readyAdvanced(
    session,
    ready.filter(({ id }) => soon.has(id)),
  )
  return ready.filter(({ id }) => !soon.has(id))
}

const walkedLater = async (
  session: DashboardAutomationSession,
  runs: DashboardAutomationRunRow[],
): Promise<void> => {
  const { defer } = session
  if (defer) await flushCounts(session)
  await afterwards(defer, DASHBOARD_RUNS_ADVANCED_WORK, async () => {
    await readyAdvanced(session, runs, advancedIfDue)
    await flushCounts(session)
  })
}

export async function signalled(
  session: DashboardAutomationSession,
  signal: DashboardSignal,
): Promise<DashboardSignalResult> {
  const { report, ready } = await heard(session, signal)
  await readyAdvanced(session, ready)
  return report
}

export const signalNow = async (
  store: DashboardStore,
  ports: DashboardPorts,
  signal: DashboardSignal,
  ahead: DashboardSignalAhead = {},
): Promise<DashboardSignalResult> => {
  const session = automationSession(store, ports, ahead.defer)
  const told = await heard(session, signal, ahead)
  await walkedLater(session, await walkedSoon(session, told))
  return told.report
}

const heardSafely = async (
  session: DashboardAutomationSession,
  signal: DashboardSignal,
  listeners: Promise<DashboardAutomationListener[]>,
): Promise<DashboardSignalHeard | null> => {
  try {
    return await heard(session, signal, { listeners })
  } catch (error) {
    log.error('signal_failed', {
      workspaceId: signal.workspaceId,
      name: signal.name,
      error: error instanceof Error ? error.message : String(error),
    })
    return null
  }
}

export const systemSignals = async (
  store: DashboardStore,
  ports: DashboardPorts,
  signals: DashboardSignal[],
  ahead: DashboardSignalAhead = {},
): Promise<void> => {
  const [first] = signals
  if (!first) return
  const session = automationSession(store, ports, ahead.defer)
  const listeners = ahead.listeners ?? begun(listenersIn(store, first.workspaceId))
  const later: DashboardAutomationRunRow[] = []
  for (const signal of signals) {
    session.inline = 0
    const told = await heardSafely(session, signal, listeners)
    if (told) later.push(...(await walkedSoon(session, told)))
  }
  await walkedLater(session, later)
}

const activityDepthOf = (email: DashboardEmailRow): number => {
  if (email.mode === DASHBOARD_MODES.TEST) return DASHBOARD_SANDBOX_SIGNAL_DEPTH
  return email.automation ? email.automation.depth + 1 : 0
}

const activityHeard = (email: DashboardEmailRow, recipient: string): boolean =>
  email.mode !== DASHBOARD_MODES.TEST || sandboxOutcomeOf(recipient) !== null

export const emailActivity = async (
  store: DashboardStore,
  ports: DashboardPorts,
  email: DashboardEmailRow,
  status: DashboardEmailStatus,
  first: boolean,
): Promise<void> => {
  const name = DASHBOARD_EMAIL_SYSTEM_EVENTS[status]
  const [recipient] = email.to
  if (!name || !recipient) return
  const session = automationSession(store, ports)
  const origin = email.automation
  const counter = DASHBOARD_EMAIL_STEP_COUNTERS[status]
  if (origin && counter && first) {
    countStep(session, email.workspaceId, origin.id, origin.stepId, counter, 1)
  }
  if (activityHeard(email, recipient)) {
    try {
      await signalled(session, {
        workspaceId: email.workspaceId,
        name,
        email: recipient.toLowerCase(),
        contactId: null,
        audienceId: null,
        data: { email_id: email.id, subject: email.subject, from: email.from },
        depth: activityDepthOf(email),
      })
    } catch (error) {
      log.error('signal_failed', {
        workspaceId: email.workspaceId,
        name,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }
  await flushCounts(session)
}

export const nextSweepAt = (
  automation: DashboardAutomationRow | null,
  after: number,
): number | null => {
  const live = automation?.live
  if (!live || automation.status !== DASHBOARD_AUTOMATION_STATUSES.ACTIVE) return null
  const { trigger, settings } = live
  const zone = sweepZoneOf(settings)
  if (trigger.kind === DASHBOARD_AUTOMATION_TRIGGER_KINDS.SCHEDULE) {
    return nextFireOf(trigger, after, zone)
  }
  if (trigger.kind === DASHBOARD_AUTOMATION_TRIGGER_KINDS.DATE && trigger.time) {
    return nextClockTime(after, zone, trigger.time, [])
  }
  return null
}

const zonedSweepOf = (
  automation: DashboardAutomationRow,
  time: string,
  zone: string,
  day: string,
  last: string | null,
): DashboardZonedSweep => {
  const opened = dateMomentOf(day, time, zone)
  const before = last === null ? null : dateMomentOf(last, time, zone)
  const following = opened === null ? null : nextSweepAt(automation, opened)
  const consecutive = before !== null && opened !== null && nextSweepAt(automation, before) === opened
  return { time, day, last: consecutive ? last : null, opened, following }
}

const startsOf = (
  sweep: DashboardZonedSweep,
  zone: string,
  fits: (key: string) => boolean,
): number[] => {
  const starts: number[] = []
  if (sweep.last !== null && sweep.opened !== null && fits(sweep.last)) {
    const late = dateMomentOf(sweep.last, sweep.time, zone)
    if (late !== null && late >= sweep.opened) starts.push(late)
  }
  if (fits(sweep.day)) {
    const own = dateMomentOf(sweep.day, sweep.time, zone)
    if (own !== null && (sweep.following === null || own < sweep.following)) starts.push(own)
  }
  return starts
}

export const releaseParked = async (
  session: DashboardAutomationSession,
  workspaceId: string,
  automationId: string,
): Promise<number> => {
  const { store, ports } = session
  const now = ports.now()
  const parked = await store.findMany(
    DASHBOARD_COLLECTIONS.AUTOMATION_RUNS,
    DASHBOARD_RUN_PARKED_FIELD,
    parkKeyOf(workspaceId, automationId),
  )
  if (parked.length > 0) {
    await store.adjustMany(
      DASHBOARD_COLLECTIONS.AUTOMATION_RUNS,
      workspaceId,
      Object.fromEntries(
        parked.map(({ id }) => [
          id,
          { at: now, when: DASHBOARD_RUN_UNFINISHED, set: { parked: null, dueAt: now } },
        ]),
      ),
    )
  }
  return parked.length
}

const unfinished = (state: DashboardAutomationStateRow): boolean =>
  backfilling(state) || state.sweepCursor !== null

const releaseStep = async (
  session: DashboardAutomationSession,
  state: DashboardAutomationStateRow,
): Promise<number> => {
  const { store, ports } = session
  const released = await releaseParked(session, state.workspaceId, state.id)
  const more = released >= DASHBOARD_SQL_FIND_MAX
  const now = ports.now()
  const automation = await automationOf(session, state.workspaceId, state.id)
  await store.adjust(DASHBOARD_COLLECTIONS.AUTOMATION_STATES, state.workspaceId, state.id, {
    at: now,
    set: {
      releasing: more,
      dueAt: more || unfinished(state) ? now : nextSweepAt(automation, now),
    },
  })
  return released
}

export const pausedByLimit = (automation: DashboardAutomationRow | null): boolean =>
  automation?.status === DASHBOARD_AUTOMATION_STATUSES.PAUSED &&
  automation.pausedReason === DASHBOARD_AUTOMATION_PAUSE_REASONS.LIMIT

const limitStep = async (
  session: DashboardAutomationSession,
  state: DashboardAutomationStateRow,
): Promise<number> => {
  const { store, ports } = session
  const { workspaceId, id } = state
  const now = ports.now()
  const workspace = await workspaceStored(store, now, workspaceId)
  const kinds = state.limitId ? [state.limitId] : DASHBOARD_SENDING_LIMITS
  if (workspace && kinds.some((kind) => emailRoomOf(workspace, kind) < 1)) {
    await store.adjust(DASHBOARD_COLLECTIONS.AUTOMATION_STATES, workspaceId, id, {
      at: now,
      set: { dueAt: limitLookAt(workspace, now) },
    })
    return 0
  }
  await store.amend(DASHBOARD_COLLECTIONS.AUTOMATIONS, workspaceId, id, {
    at: now,
    when: { [DASHBOARD_PAUSED_REASON_FIELD]: DASHBOARD_AUTOMATION_PAUSE_REASONS.LIMIT },
    set: DASHBOARD_AUTOMATION_RESUMED,
  })
  forgetAutomation(session, workspaceId, id)
  return releaseStep(session, state)
}

export const backfillable = (trigger: DashboardAutomationTrigger): boolean =>
  trigger.kind === DASHBOARD_AUTOMATION_TRIGGER_KINDS.EVENT &&
  DASHBOARD_BACKFILL_EVENTS.includes(trigger.event ?? '')

export const backfilling = (state: DashboardAutomationStateRow | null): boolean =>
  Boolean(state?.backfill && state.backfill.finishedAt === null)

const backfillStatusOf = (trigger: DashboardAutomationTrigger): DashboardContactStatus | undefined => {
  if (trigger.event === DASHBOARD_SYSTEM_EVENTS.CONTACT_SUBSCRIBED) {
    return DASHBOARD_CONTACT_STATUSES.SUBSCRIBED
  }
  if (trigger.event === DASHBOARD_SYSTEM_EVENTS.CONTACT_UNSUBSCRIBED) {
    return DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED
  }
  return undefined
}

const backfillPage = async (
  store: DashboardStore,
  workspaceId: string,
  trigger: DashboardAutomationTrigger,
  offset: number,
): Promise<DashboardMembersPage> => {
  const status = backfillStatusOf(trigger)
  if (trigger.audienceId) {
    return membersOf(store, workspaceId, trigger.audienceId, {
      status,
      limit: DASHBOARD_SWEEP_CHUNK,
      offset,
    })
  }
  const page = await store.list(DASHBOARD_COLLECTIONS.CONTACTS, {
    workspaceId,
    filters: status ? { status } : {},
    limit: DASHBOARD_SWEEP_CHUNK,
    offset,
    oldestFirst: true,
  })
  return { rows: page.rows, total: page.total, read: page.rows.length }
}

const backfillStep = async (
  session: DashboardAutomationSession,
  state: DashboardAutomationStateRow,
): Promise<number> => {
  const { store, ports } = session
  const { workspaceId } = state
  const now = ports.now()
  const backfill = state.backfill
  if (!backfill) return 0
  const automation = await automationOf(session, workspaceId, state.id)
  const live = automation?.live
  if (!automation || !live || !backfillable(live.trigger)) {
    await store.adjust(DASHBOARD_COLLECTIONS.AUTOMATION_STATES, workspaceId, state.id, {
      at: now,
      set: { backfill: { ...backfill, finishedAt: now }, dueAt: nextSweepAt(automation, now) },
    })
    return 0
  }
  if (automation.status !== DASHBOARD_AUTOMATION_STATUSES.ACTIVE) {
    await store.adjust(DASHBOARD_COLLECTIONS.AUTOMATION_STATES, workspaceId, state.id, {
      at: now,
      set: { dueAt: null },
    })
    return 0
  }
  const { trigger } = live
  const page = await backfillPage(store, workspaceId, trigger, backfill.cursor)
  const anywhere = trigger.event === DASHBOARD_SYSTEM_EVENTS.CONTACT_JOINED && !trigger.audienceId
  let entered = 0
  for (const contact of page.rows) {
    if (anywhere && contact.audienceIds.length === 0) continue
    const signal: DashboardSignal = {
      workspaceId,
      name: trigger.event ?? '',
      email: contact.email,
      contactId: contact.id,
      audienceId: null,
      data: {},
      depth: 0,
    }
    const run = await startedBy(session, automation, signal, now, DASHBOARD_RUN_SOURCES.BACKFILL)
    if (run) entered += 1
  }
  const reached = backfill.cursor + page.read
  const done = page.read === 0 || reached >= page.total
  await store.adjust(DASHBOARD_COLLECTIONS.AUTOMATION_STATES, workspaceId, state.id, {
    at: now,
    set: {
      backfill: {
        ...backfill,
        cursor: reached,
        checked: backfill.checked + page.read,
        entered: backfill.entered + entered,
        total: page.total,
        finishedAt: done ? now : null,
      },
      dueAt: done ? nextSweepAt(automation, now) : now,
    },
  })
  return entered
}

const dayShifted = (day: string, days: number): string => {
  const number = dayNumberOf(day)
  return number === null
    ? day
    : isoOf((number - days) * DASHBOARD_DAY_MS).slice(0, DASHBOARD_DAY_KEY_LENGTH)
}

const dateDue = (
  contact: DashboardContactRow,
  trigger: DashboardAutomationTrigger,
  day: string,
): boolean => {
  const held = contact.properties?.[trigger.property ?? '']
  if (typeof held !== 'string' || dayNumberOf(held) === null) return false
  const target = dayShifted(day, trigger.offsetDays ?? 0)
  return trigger.yearly
    ? sameMonthDay(held, target)
    : held.slice(0, DASHBOARD_DAY_KEY_LENGTH) === target
}

const sweepStep = async (
  session: DashboardAutomationSession,
  state: DashboardAutomationStateRow,
): Promise<number> => {
  const { store, ports } = session
  const { workspaceId } = state
  const now = ports.now()
  const automation = await automationOf(session, workspaceId, state.id)
  const live = automation?.live
  const audienceId = live?.trigger.audienceId
  if (!automation || !live || !audienceId || nextSweepAt(automation, now) === null) {
    await store.adjust(DASHBOARD_COLLECTIONS.AUTOMATION_STATES, workspaceId, state.id, {
      at: now,
      set: { dueAt: null, sweepCursor: null },
    })
    return 0
  }
  const { trigger, settings } = live
  const zone = sweepZoneOf(settings)
  const cursor = state.sweepCursor ?? 0
  const starting = state.sweepCursor === null
  const day = starting ? dayKeyOf(now, zone) : state.sweepDay
  const last = starting ? state.sweepDay || null : state.sweepLast
  const page = await membersOf(store, workspaceId, audienceId, {
    status: settings.respectUnsubscribes ? DASHBOARD_CONTACT_STATUSES.SUBSCRIBED : undefined,
    limit: DASHBOARD_SWEEP_CHUNK,
    offset: cursor,
  })
  const dated = trigger.kind === DASHBOARD_AUTOMATION_TRIGGER_KINDS.DATE
  const sweep = settings.timezoneProperty
    ? zonedSweepOf(automation, trigger.time ?? '', zone, day, last)
    : null
  let entered = 0
  for (const contact of page.rows) {
    const fits = (key: string): boolean => !dated || dateDue(contact, trigger, key)
    const starts = sweep
      ? startsOf(sweep, contactZoneOf(settings, contact), fits)
      : fits(day)
        ? [now]
        : []
    for (const startAt of starts) {
      const run = await enterRun(session, {
        automation,
        email: contact.email,
        contactId: contact.id,
        source: trigger.kind,
        data: {},
        depth: 0,
        startAt,
      })
      if (run) entered += 1
    }
  }
  const reached = cursor + page.read
  const done = page.read === 0 || reached >= page.total
  await store.adjust(DASHBOARD_COLLECTIONS.AUTOMATION_STATES, workspaceId, state.id, {
    at: now,
    set: {
      sweepCursor: done ? null : reached,
      sweepDay: day,
      sweepLast: last,
      dueAt: done ? nextSweepAt(automation, now) : now,
    },
  })
  return entered
}

export const advanceAutomations = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<DashboardTickReport> => {
  const session = automationSession(store, ports)
  session.inline = DASHBOARD_RUN_INLINE_MAX
  session.asks = DASHBOARD_AI_CALLS_PER_TICK
  const report: DashboardTickReport = { swept: 0, released: 0, advanced: 0 }
  const begun = ports.now()
  const states = await store.claimDue(
    DASHBOARD_COLLECTIONS.AUTOMATION_STATES,
    begun,
    begun + DASHBOARD_RUN_LEASE_MS,
    DASHBOARD_AUTOMATIONS_PER_TICK,
  )
  const unswept = await takeTurns(
    states,
    { lanes: DASHBOARD_SWEEP_LANES, until: begun + DASHBOARD_SWEEP_TICK_MS, now: ports.now },
    async (state) => {
      const automation = await automationOf(session, state.workspaceId, state.id)
      if (pausedByLimit(automation)) report.released += await limitStep(session, state)
      else if (state.releasing) report.released += await releaseStep(session, state)
      else if (backfilling(state)) report.swept += await backfillStep(session, state)
      else report.swept += await sweepStep(session, state)
    },
  )
  await handBack(store, DASHBOARD_COLLECTIONS.AUTOMATION_STATES, unswept, ports.now)
  const now = ports.now()
  const runs = await store.claimDue(
    DASHBOARD_COLLECTIONS.AUTOMATION_RUNS,
    now,
    now + DASHBOARD_RUN_LEASE_MS,
    DASHBOARD_RUNS_PER_TICK,
  )
  const left = await takeTurns(
    runs,
    { lanes: DASHBOARD_RUN_LANES, until: now + DASHBOARD_RUN_TICK_MS, now: ports.now },
    async (claimed) => {
      const run = await store.get(
        DASHBOARD_COLLECTIONS.AUTOMATION_RUNS,
        claimed.workspaceId,
        claimed.id,
      )
      if (!run || run.dueAt !== claimed.dueAt) return
      if (await roomIsSpent(session, run.workspaceId)) {
        const at = ports.now()
        await store.adjust(DASHBOARD_COLLECTIONS.AUTOMATION_RUNS, run.workspaceId, run.id, {
          at,
          set: { dueAt: at + DASHBOARD_TEXT_RUN_WAIT_MS },
        })
        return
      }
      await safelyAdvanced(session, run)
      report.advanced += 1
    },
    ({ workspaceId, email }) => parkKeyOf(workspaceId, email),
  )
  await handBack(store, DASHBOARD_COLLECTIONS.AUTOMATION_RUNS, left, ports.now)
  await flushCounts(session)
  return report
}

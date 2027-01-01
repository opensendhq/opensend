import { DASHBOARD_ALL_SCOPES, DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import {
  DASHBOARD_IMPORT_ACTIVE,
  DASHBOARD_IMPORT_ACTOR,
  DASHBOARD_IMPORT_ATTEMPTS_MAX,
  DASHBOARD_IMPORT_CALLS_PER_SLICE,
  DASHBOARD_IMPORT_FATAL,
  DASHBOARD_IMPORT_KEY_GONE,
  DASHBOARD_IMPORT_KEY_TTL_MS,
  DASHBOARD_IMPORT_LEASE_MS,
  DASHBOARD_IMPORT_ORDER,
  DASHBOARD_IMPORT_RETRY_MS,
  DASHBOARD_IMPORT_SLICE_MS,
  DASHBOARD_IMPORT_START,
  DASHBOARD_IMPORT_TOOK_LONG,
  DASHBOARD_IMPORTS_PER_TICK,
} from '#api/constants/dashboard-imports'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_ERROR_CODES,
  DASHBOARD_IMPORT_RESOURCES,
  DASHBOARD_IMPORT_STATUSES,
  DASHBOARD_MODES,
} from '#api/constants/dashboard-sets'
import { valuesOf } from '#api/constants/sets'
import { dashboardErrorOf } from '#api/lib/dashboard/errors'
import { importSpent, importSteps } from '#api/lib/dashboard/import-steps'
import { resendSource } from '#api/lib/dashboard/source-resend'
import { createLog } from '#api/lib/log'
import type {
  DashboardActor,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardImportBudget,
  DashboardImportRow,
  DashboardImportRun,
} from '#api/types/interfaces/dashboard-imports'
import type { DashboardImportReport } from '#api/types/types/dashboard-imports'
import type {
  DashboardImportResource,
  DashboardImportStatus,
} from '#api/types/types/dashboard-sets'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const blankImportReport = (): DashboardImportReport => {
  const report: Partial<DashboardImportReport> = {}
  for (const resource of valuesOf(DASHBOARD_IMPORT_RESOURCES)) {
    report[resource] = { found: 0, created: 0, reused: 0, skipped: 0, notes: [] }
  }
  return report as DashboardImportReport
}

export const importBudget = (
  ports: DashboardPorts,
  callsMax: number = DASHBOARD_IMPORT_CALLS_PER_SLICE,
): DashboardImportBudget => ({
  calls: 0,
  callsMax,
  deadline: ports.now() + DASHBOARD_IMPORT_SLICE_MS,
})

export const importIsActive = (status: DashboardImportStatus): boolean =>
  DASHBOARD_IMPORT_ACTIVE.includes(status)

const actorOf = (job: DashboardImportRow): DashboardActor => ({
  kind: DASHBOARD_ACTOR_KINDS.KEY,
  workspaceId: job.workspaceId,
  userId: null,
  keyId: null,
  name: DASHBOARD_IMPORT_ACTOR,
  email: '',
  image: null,
  role: null,
  scopes: DASHBOARD_ALL_SCOPES,
  domainId: null,
  mode: DASHBOARD_MODES.LIVE,
})

const stepAfter = (
  job: DashboardImportRow,
  step: DashboardImportResource | null,
): DashboardImportResource | null => {
  const steps = DASHBOARD_IMPORT_ORDER.filter((resource) => job.resources.includes(resource))
  return steps[step === null ? 0 : steps.indexOf(step) + 1] ?? null
}

const saved = (
  store: DashboardStore,
  job: DashboardImportRow,
  at: number,
  set: Record<string, unknown>,
): Promise<boolean> =>
  store.adjust(DASHBOARD_COLLECTIONS.IMPORTS, job.workspaceId, job.id, { at, set })

const ended = async (
  store: DashboardStore,
  ports: DashboardPorts,
  job: DashboardImportRow,
  status: DashboardImportStatus,
  lastError: string | null,
): Promise<void> => {
  const now = ports.now()
  await saved(store, job, now, {
    status,
    lastError,
    report: job.report,
    step: null,
    credential: null,
    dueAt: null,
    finishedAt: now,
  })
}

const stepped = async (run: DashboardImportRun): Promise<void> => {
  const { job, store, ports } = run
  while (job.step !== null) {
    const live = await store.get(DASHBOARD_COLLECTIONS.IMPORTS, job.workspaceId, job.id)
    if (!live || !importIsActive(live.status)) {
      if (live) await saved(store, job, ports.now(), { dueAt: null, credential: null })
      return
    }
    const step = importSteps[job.step]
    const next = step ? await step(run, job.cursor) : null
    if (next) {
      job.cursor = next
    } else {
      job.step = stepAfter(job, job.step)
      job.cursor = DASHBOARD_IMPORT_START
    }
    if (job.step === null) break
    const at = ports.now()
    const spent = importSpent(run)
    await saved(store, job, at, {
      step: job.step,
      cursor: job.cursor,
      report: job.report,
      attempts: 0,
      lastError: null,
      dueAt: spent ? at : at + DASHBOARD_IMPORT_LEASE_MS,
    })
    if (spent) return
  }
  await ended(store, ports, job, DASHBOARD_IMPORT_STATUSES.COMPLETED, null)
}

export const advanceImport = async (
  store: DashboardStore,
  ports: DashboardPorts,
  claimed: DashboardImportRow,
): Promise<void> => {
  const job = structuredClone(claimed)
  try {
    const now = ports.now()
    if (!importIsActive(job.status)) {
      await saved(store, job, now, { dueAt: null, credential: null })
      return
    }
    const token = await ports.vault?.open(job.credential)
    if (!token) {
      await ended(store, ports, job, DASHBOARD_IMPORT_STATUSES.FAILED, DASHBOARD_IMPORT_KEY_GONE)
      return
    }
    if (now - job.createdAt > DASHBOARD_IMPORT_KEY_TTL_MS) {
      await ended(store, ports, job, DASHBOARD_IMPORT_STATUSES.FAILED, DASHBOARD_IMPORT_TOOK_LONG)
      return
    }
    const budget = importBudget(ports)
    job.step ??= stepAfter(job, null)
    if (job.status === DASHBOARD_IMPORT_STATUSES.QUEUED) {
      job.status = DASHBOARD_IMPORT_STATUSES.RUNNING
      job.startedAt = now
      await saved(store, job, now, { status: job.status, startedAt: now, step: job.step })
    }
    await stepped({
      job,
      context: { actor: actorOf(job), store, ports },
      store,
      ports,
      source: resendSource(ports, token, budget),
      budget,
      segments: null,
    })
  } catch (cause) {
    const error = dashboardErrorOf(cause)
    if (error.kind === DASHBOARD_ERROR_CODES.INTERNAL_ERROR) log.error('import_failed', { cause })
    const attempts = claimed.attempts + 1
    const fatal = DASHBOARD_IMPORT_FATAL.some((code) => code === error.code)
    if (fatal || attempts >= DASHBOARD_IMPORT_ATTEMPTS_MAX) {
      await ended(store, ports, job, DASHBOARD_IMPORT_STATUSES.FAILED, error.message)
      return
    }
    const at = ports.now()
    await saved(store, job, at, {
      attempts,
      lastError: error.message,
      dueAt: at + attempts * DASHBOARD_IMPORT_RETRY_MS,
    })
  }
}

export const advanceImports = async (store: DashboardStore, ports: DashboardPorts): Promise<number> => {
  const now = ports.now()
  const due = await store.claimDue(
    DASHBOARD_COLLECTIONS.IMPORTS,
    now,
    now + DASHBOARD_IMPORT_LEASE_MS,
    DASHBOARD_IMPORTS_PER_TICK,
  )
  for (const job of due) await advanceImport(store, ports, job)
  return due.length
}

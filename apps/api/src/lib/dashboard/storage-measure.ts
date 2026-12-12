import { DASHBOARD_GLOBAL_SCOPE, DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_IMAGE_STATUSES } from '#api/constants/dashboard-images'
import { DASHBOARD_INBOUND_FILE_STATES } from '#api/constants/dashboard-inbound'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_STORAGE_IMAGES_PER_STEP,
  DASHBOARD_STORAGE_INBOUND_PER_STEP,
  DASHBOARD_STORAGE_MEASURE_ID,
  DASHBOARD_STORAGE_MEASURE_MS,
  DASHBOARD_STORAGE_MEASURE_STEPS,
  DASHBOARD_STORAGE_PHASES,
} from '#api/constants/dashboard-storage'
import { inboundBodyEntriesOf } from '#api/lib/dashboard/inbound-body'
import { inboundFilesOf } from '#api/lib/dashboard/inbound-files'
import { storageKeptMany } from '#api/lib/dashboard/storage'
import { createLog } from '#api/lib/log'
import type {
  DashboardPorts,
  DashboardQuery,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type {
  DashboardStorageCursor,
  DashboardStorageMeasureRow,
} from '#api/types/interfaces/dashboard-storage'

const log = createLog(DASHBOARD_LOG_SCOPE)

const queryAfter = (
  job: DashboardStorageMeasureRow,
  workspaceId: string,
  limit: number,
  there: boolean,
): DashboardQuery => {
  const query: DashboardQuery = { workspaceId, limit, offset: 0, oldestFirst: true }
  if (job.after === null) return query
  return there ? { ...query, after: job.after } : { ...query, since: job.afterAt ?? 0 }
}

const imagesStep = async (
  store: DashboardStore,
  now: number,
  job: DashboardStorageMeasureRow,
  workspaceId: string,
): Promise<DashboardStorageCursor> => {
  const there =
    job.after !== null &&
    (await store.get(DASHBOARD_COLLECTIONS.IMAGES, workspaceId, job.after)) !== null
  const page = await store.list(
    DASHBOARD_COLLECTIONS.IMAGES,
    queryAfter(job, workspaceId, DASHBOARD_STORAGE_IMAGES_PER_STEP, there),
  )
  const found = await storageKeptMany(
    store,
    now,
    workspaceId,
    page.rows.flatMap((row) =>
      row.status === DASHBOARD_IMAGE_STATUSES.READY && row.key && row.size !== null
        ? [{ id: row.id, key: row.key, size: row.size }]
        : [],
    ),
  )
  const last = page.rows.at(-1)
  if (!last || page.rows.length < DASHBOARD_STORAGE_IMAGES_PER_STEP) {
    return {
      phase: DASHBOARD_STORAGE_PHASES.INBOUND,
      after: null,
      afterAt: null,
      found: job.found + found,
      done: false,
    }
  }
  return {
    phase: DASHBOARD_STORAGE_PHASES.IMAGES,
    after: last.id,
    afterAt: last.createdAt,
    found: job.found + found,
    done: false,
  }
}

const inboundStep = async (
  store: DashboardStore,
  now: number,
  job: DashboardStorageMeasureRow,
  workspaceId: string,
): Promise<DashboardStorageCursor> => {
  const there =
    job.after !== null &&
    (await store.get(DASHBOARD_COLLECTIONS.INBOUND, workspaceId, job.after)) !== null
  const page = await store.list(
    DASHBOARD_COLLECTIONS.INBOUND,
    queryAfter(job, workspaceId, DASHBOARD_STORAGE_INBOUND_PER_STEP, there),
  )
  const found = await storageKeptMany(
    store,
    now,
    workspaceId,
    page.rows.flatMap((row) => [
      ...inboundBodyEntriesOf(row),
      ...inboundFilesOf(row).flatMap((file) =>
        file.state === DASHBOARD_INBOUND_FILE_STATES.STORED && file.key
          ? [{ id: file.id, key: file.key, size: file.size }]
          : [],
      ),
    ]),
  )
  const last = page.rows.at(-1)
  return {
    phase: DASHBOARD_STORAGE_PHASES.INBOUND,
    after: last?.id ?? null,
    afterAt: last?.createdAt ?? null,
    found: job.found + found,
    done: !last || page.rows.length < DASHBOARD_STORAGE_INBOUND_PER_STEP,
  }
}

const measuredStep = async (
  store: DashboardStore,
  now: number,
  job: DashboardStorageMeasureRow,
  workspaceId: string,
): Promise<DashboardStorageCursor> => {
  const workspace = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  if (!workspace) {
    return { phase: job.phase, after: null, afterAt: null, found: job.found, done: true }
  }
  return job.phase === DASHBOARD_STORAGE_PHASES.IMAGES
    ? imagesStep(store, now, job, workspaceId)
    : inboundStep(store, now, job, workspaceId)
}

export const measureStorage = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<number> => {
  const started = ports.now()
  let steps = 0
  try {
    let job = await store.get(
      DASHBOARD_COLLECTIONS.STORAGE_MEASURES,
      DASHBOARD_GLOBAL_SCOPE,
      DASHBOARD_STORAGE_MEASURE_ID,
    )
    while (
      job &&
      steps < DASHBOARD_STORAGE_MEASURE_STEPS &&
      ports.now() - started < DASHBOARD_STORAGE_MEASURE_MS
    ) {
      const [workspaceId, ...rest] = job.workspaces
      if (!workspaceId) {
        await store.remove(
          DASHBOARD_COLLECTIONS.STORAGE_MEASURES,
          DASHBOARD_GLOBAL_SCOPE,
          DASHBOARD_STORAGE_MEASURE_ID,
        )
        return steps
      }
      const cursor = await measuredStep(store, ports.now(), job, workspaceId)
      steps += 1
      const next = cursor.done
        ? {
            workspaces: rest,
            phase: DASHBOARD_STORAGE_PHASES.IMAGES,
            after: null,
            afterAt: null,
            found: 0,
          }
        : {
            workspaces: job.workspaces,
            phase: cursor.phase,
            after: cursor.after,
            afterAt: cursor.afterAt,
            found: cursor.found,
          }
      const at = ports.now()
      await store.adjust(
        DASHBOARD_COLLECTIONS.STORAGE_MEASURES,
        DASHBOARD_GLOBAL_SCOPE,
        DASHBOARD_STORAGE_MEASURE_ID,
        { at, set: next },
      )
      Object.assign(job, next)
      job.updatedAt = at
    }
  } catch (cause) {
    log.error('storage_measure_failed', {
      error: cause instanceof Error ? cause.message : String(cause),
    })
  }
  return steps
}

import {
  DASHBOARD_PLATFORM_EVENT_LEASE_MS,
  DASHBOARD_PLATFORM_LOG_SCOPE,
} from '#api/constants/dashboard-platform'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_PLATFORM_OUTCOMES,
} from '#api/constants/dashboard-sets'
import { createLog } from '#api/lib/log'
import type { DashboardEventOnce } from '#api/types/interfaces/dashboard-platform'
import type { DashboardPlatformOutcome } from '#api/types/types/dashboard-sets'

const log = createLog(DASHBOARD_PLATFORM_LOG_SCOPE)

const errorText = (error: unknown): string =>
  error instanceof Error ? error.message : String(error)

const answeredAlready = async ({
  store,
  workspaceId,
  id,
  type,
  now,
}: DashboardEventOnce): Promise<DashboardPlatformOutcome | null> => {
  const at = now()
  const isNew = await store.insert(DASHBOARD_COLLECTIONS.PLATFORM_EVENTS, {
    id,
    workspaceId,
    createdAt: at,
    updatedAt: at,
    type,
    seen: 1,
    startedAt: at,
    done: false,
  })
  if (isNew) return null
  const mark = await store.get(DASHBOARD_COLLECTIONS.PLATFORM_EVENTS, workspaceId, id)
  if (!mark) return DASHBOARD_PLATFORM_OUTCOMES.UNAVAILABLE
  const { startedAt, done } = mark
  if (startedAt === undefined || done) return DASHBOARD_PLATFORM_OUTCOMES.DUPLICATE
  if (startedAt + DASHBOARD_PLATFORM_EVENT_LEASE_MS > at) {
    return DASHBOARD_PLATFORM_OUTCOMES.UNAVAILABLE
  }
  const taken = await store.amend(DASHBOARD_COLLECTIONS.PLATFORM_EVENTS, workspaceId, id, {
    at,
    when: { startedAt },
    add: { seen: 1 },
    set: { startedAt: at },
  })
  return taken ? null : DASHBOARD_PLATFORM_OUTCOMES.UNAVAILABLE
}

const markedDone = async ({ store, workspaceId, id, now }: DashboardEventOnce): Promise<void> => {
  try {
    await store.adjust(DASHBOARD_COLLECTIONS.PLATFORM_EVENTS, workspaceId, id, {
      at: now(),
      set: { done: true },
    })
  } catch (error) {
    log.error('platform_event_not_marked', { workspaceId, id, error: errorText(error) })
  }
}

export const handledOnce = async (
  event: DashboardEventOnce,
  handle: () => Promise<DashboardPlatformOutcome>,
): Promise<DashboardPlatformOutcome> => {
  const { store, workspaceId, id, type } = event
  const answered = await answeredAlready(event)
  if (answered) return answered
  let outcome: DashboardPlatformOutcome
  try {
    outcome = await handle()
  } catch (error) {
    log.error('platform_event_failed', { workspaceId, type, error: errorText(error) })
    outcome = DASHBOARD_PLATFORM_OUTCOMES.UNAVAILABLE
  }
  if (outcome === DASHBOARD_PLATFORM_OUTCOMES.UNAVAILABLE) {
    await store.remove(DASHBOARD_COLLECTIONS.PLATFORM_EVENTS, workspaceId, id)
  } else {
    await markedDone(event)
  }
  return outcome
}

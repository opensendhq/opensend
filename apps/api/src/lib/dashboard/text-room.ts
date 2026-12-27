import { DASHBOARD_FREE_PLAN } from '#api/constants/dashboard-defaults'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import {
  DASHBOARD_DATABASE_REFUSAL,
  DASHBOARD_TEXT_COUNTED,
  DASHBOARD_TEXT_EFFECTS,
  DASHBOARD_TEXT_FIELD,
  DASHBOARD_TEXT_LOG_SCOPE,
  DASHBOARD_TEXT_MONTH_MAX,
  DASHBOARD_TEXT_OPEN,
  DASHBOARD_TEXT_OPEN_METHODS,
  DASHBOARD_TEXT_PER_CHARACTER,
  DASHBOARD_TEXT_PLAN_FIELD,
  DASHBOARD_TEXT_REQUEST_MAX,
  DASHBOARD_TEXT_SPENT,
  DASHBOARD_TEXT_USAGE,
} from '#api/constants/dashboard-text'
import { refusedWith } from '#api/lib/dashboard/errors'
import { periodOf, workspaceStored } from '#api/lib/dashboard/plan-usage'
import { createLog } from '#api/lib/log'
import type {
  DashboardActor,
  DashboardContext,
  DashboardMethod,
  DashboardRefusalDetail,
  DashboardStore,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardRows } from '#api/types/types/dashboard'
import type { DashboardCollection } from '#api/types/types/dashboard-sets'

const log = createLog(DASHBOARD_TEXT_LOG_SCOPE)

export const textLeftOf = (row: DashboardWorkspaceRow | null, now: number): number | null => {
  if (row?.plan.id !== DASHBOARD_FREE_PLAN.id) return null
  const written = now >= row.plan.renewsAt ? 0 : (row.usage[DASHBOARD_TEXT_USAGE] ?? 0)
  return DASHBOARD_TEXT_MONTH_MAX - written
}

export const textIsSpent = (
  { growth }: DashboardStore,
  workspaceId: string,
  left: number | null | undefined,
): boolean =>
  typeof left === 'number' && (growth.crowded() || growth.of(workspaceId) >= left)

export const textLeftNow = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
): Promise<number | null> => {
  const collection = DASHBOARD_COLLECTIONS.WORKSPACES
  const seen = textLeftOf(await store.recent(collection, workspaceId, workspaceId), now)
  return textIsSpent(store, workspaceId, seen)
    ? textLeftOf(await store.get(collection, workspaceId, workspaceId), now)
    : seen
}

const refusalOf = ({ growth }: DashboardStore): DashboardRefusalDetail =>
  growth.crowded() ? DASHBOARD_DATABASE_REFUSAL : DASHBOARD_TEXT_SPENT

export const textRefusalOf = (
  store: DashboardStore,
  { workspaceId, textLeft }: DashboardActor,
): DashboardRefusalDetail | null =>
  textIsSpent(store, workspaceId, textLeft) ? refusalOf(store) : null

export const writesText = ({ effect, name, namespace }: DashboardMethod): boolean =>
  DASHBOARD_TEXT_EFFECTS.includes(effect) &&
  !DASHBOARD_TEXT_OPEN.includes(namespace) &&
  !DASHBOARD_TEXT_OPEN_METHODS.includes(name)

const reserved = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  bytes: number,
): Promise<boolean> =>
  (await store.amend(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId, {
    at: now,
    when: { [DASHBOARD_TEXT_PLAN_FIELD]: DASHBOARD_FREE_PLAN.id },
    add: { [DASHBOARD_TEXT_FIELD]: bytes },
    within: { [DASHBOARD_TEXT_FIELD]: DASHBOARD_TEXT_MONTH_MAX },
  })) !== null

export const textTaken = async (
  store: DashboardStore,
  now: number,
  workspaceId: string,
  left: number | null | undefined,
  bytes: number,
): Promise<(() => void) | null> => {
  const free = (): void => undefined
  if (typeof left !== 'number') return free
  if (textIsSpent(store, workspaceId, left)) return null
  if (bytes < DASHBOARD_TEXT_COUNTED) return free
  const given = (): void => store.growth.release(workspaceId, bytes)
  if (await reserved(store, now, workspaceId, bytes)) return given
  const workspace = await workspaceStored(store, now, workspaceId)
  if (workspace && textLeftOf(workspace, now) === null) return free
  return (await reserved(store, now, workspaceId, bytes)) ? given : null
}

export const withTextRoom = async <Answer>(
  { store, ports, actor }: DashboardContext,
  characters: number,
  work: () => Promise<Answer>,
): Promise<Answer> => {
  const bytes = characters * DASHBOARD_TEXT_PER_CHARACTER
  const given = await textTaken(store, ports.now(), actor.workspaceId, actor.textLeft, bytes)
  if (!given) throw refusedWith(refusalOf(store))
  try {
    return await work()
  } finally {
    given()
  }
}

export const charactersIn = (value: unknown): number => JSON.stringify(value ?? null).length

export const charactersAsked = (input: unknown): number =>
  Math.min(charactersIn(input), DASHBOARD_TEXT_REQUEST_MAX / DASHBOARD_TEXT_PER_CHARACTER)

export const storedWithRoom = <Name extends DashboardCollection>(
  context: DashboardContext,
  collection: Name,
  row: DashboardRows[Name],
): Promise<DashboardRows[Name]> =>
  withTextRoom(context, charactersIn(row), () => context.store.put(collection, row))

export const textSettled = async (store: DashboardStore, now: number): Promise<void> => {
  const { growth } = store
  for (const workspaceId of growth.over(DASHBOARD_TEXT_COUNTED)) {
    const written = growth.take(workspaceId)
    try {
      const row = await store.amend(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId, {
        at: now,
        when: { [DASHBOARD_TEXT_PLAN_FIELD]: DASHBOARD_FREE_PLAN.id },
        add: { [DASHBOARD_TEXT_FIELD]: written },
        floor: { [DASHBOARD_TEXT_FIELD]: 0 },
      })
      if (row && now >= row.plan.renewsAt) await periodOf(store, now, row)
    } catch (error) {
      growth.release(workspaceId, -written)
      log.warn('text_uncounted', {
        workspaceId,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }
}

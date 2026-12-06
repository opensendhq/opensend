import {
  DASHBOARD_IDEMPOTENCY_BUSY_MS,
  DASHBOARD_IDEMPOTENCY_FIELD,
  DASHBOARD_IDEMPOTENCY_SEPARATOR,
  DASHBOARD_IDEMPOTENCY_TTL_MS,
} from '#api/constants/dashboard-emails'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_MODES,
  DASHBOARD_REFUSALS,
} from '#api/constants/dashboard-sets'
import { refused } from '#api/lib/dashboard/errors'
import type {
  DashboardContext,
  DashboardIdempotencyRow,
  DashboardIdempotent,
} from '#api/types/interfaces/dashboard'

const namespaceOf = (context: DashboardContext): string[] =>
  context.actor.mode === DASHBOARD_MODES.TEST ? [DASHBOARD_MODES.TEST] : []

const once = <Answer>(): DashboardIdempotent<Answer> => ({
  replayed: null,
  keep: () => Promise.resolve(),
  drop: () => Promise.resolve(),
  dedupe: null,
})

export const idempotent = async <Answer>(
  context: DashboardContext,
  call: string,
  input: Record<string, unknown>,
): Promise<DashboardIdempotent<Answer>> => {
  const key = input[DASHBOARD_IDEMPOTENCY_FIELD]
  if (typeof key !== 'string' || !key) return once()

  const { store, ports } = context
  const { workspaceId } = context.actor
  const id = await ports.hash(
    [...namespaceOf(context), workspaceId, call, key].join(DASHBOARD_IDEMPOTENCY_SEPARATOR),
  )
  const fingerprint = await ports.hash(
    JSON.stringify({ ...input, [DASHBOARD_IDEMPOTENCY_FIELD]: undefined }),
  )
  const now = ports.now()
  const blank: DashboardIdempotencyRow = {
    id,
    workspaceId,
    createdAt: now,
    updatedAt: now,
    count: 0,
    fingerprint,
    answer: null,
  }
  const collection = DASHBOARD_COLLECTIONS.IDEMPOTENCY
  const known = await store.get(collection, workspaceId, id)
  const stale =
    known !== null &&
    now - known.createdAt >
      (known.answer === null ? DASHBOARD_IDEMPOTENCY_BUSY_MS : DASHBOARD_IDEMPOTENCY_TTL_MS)
  if (stale) await store.remove(collection, workspaceId, id)
  await store.adjust(collection, workspaceId, id, { at: now, add: { count: 1 } }, blank)
  const held = await store.get(collection, workspaceId, id)

  if (held && held.count > 1) {
    if (held.fingerprint !== fingerprint) throw refused(DASHBOARD_REFUSALS.IDEMPOTENCY_MISMATCH)
    if (held.answer === null) throw refused(DASHBOARD_REFUSALS.IDEMPOTENCY_BUSY)
    return { ...once<Answer>(), replayed: JSON.parse(held.answer) as Answer, dedupe: id }
  }

  return {
    replayed: null,
    dedupe: id,
    keep: async (answer) => {
      await store.put(collection, {
        ...blank,
        count: 1,
        updatedAt: ports.now(),
        answer: JSON.stringify(answer),
      })
    },
    drop: async () => {
      await store.remove(collection, workspaceId, id)
    },
  }
}

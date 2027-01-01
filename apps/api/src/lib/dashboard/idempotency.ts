import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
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
import { retried } from '#api/lib/dashboard/retried'
import { sendLeaseOf } from '#api/lib/dashboard/send-lease'
import { createLog } from '#api/lib/log'
import type {
  DashboardContext,
  DashboardIdempotencyDoubt,
  DashboardIdempotencyRow,
  DashboardIdempotent,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

const log = createLog(DASHBOARD_LOG_SCOPE)

const namespaceOf = (context: DashboardContext): string[] =>
  context.actor.mode === DASHBOARD_MODES.TEST ? [DASHBOARD_MODES.TEST] : []

const isOver = (
  ports: DashboardPorts,
  { answer, createdAt }: DashboardIdempotencyRow,
  now: number,
): boolean =>
  now - createdAt >
  (answer === null
    ? sendLeaseOf(ports, DASHBOARD_IDEMPOTENCY_BUSY_MS)
    : DASHBOARD_IDEMPOTENCY_TTL_MS)

const takenOver = async (
  store: DashboardStore,
  held: DashboardIdempotencyRow,
  first: DashboardIdempotencyRow,
): Promise<boolean> => {
  const { workspaceId, id, createdAt, fingerprint, answer } = first
  const won = await store.amend(DASHBOARD_COLLECTIONS.IDEMPOTENCY, workspaceId, id, {
    at: createdAt,
    when: { updatedAt: held.updatedAt },
    set: { createdAt, fingerprint, answer },
  })
  if (!won) return false
  await store.put(DASHBOARD_COLLECTIONS.IDEMPOTENCY, first)
  return true
}

const once = <Answer>(): DashboardIdempotent<Answer> => ({
  replayed: null,
  again: null,
  keep: () => Promise.resolve(),
  doubt: () => Promise.resolve(),
  drop: () => Promise.resolve(),
  dedupe: null,
})

const doubtedIn = (answer: string | null): string | null => {
  const read = JSON.parse(answer ?? 'null') as Partial<DashboardIdempotencyDoubt> | null
  return read?.doubted ?? null
}

export const idempotent = async <Answer>(
  context: DashboardContext,
  call: string,
  input: Record<string, unknown>,
): Promise<DashboardIdempotent<Answer>> => {
  const key = input[DASHBOARD_IDEMPOTENCY_FIELD]
  if (typeof key !== 'string' || !key) return once()

  const { store, ports } = context
  const { workspaceId } = context.actor
  const [id, fingerprint] = await Promise.all([
    ports.hash(
      [...namespaceOf(context), workspaceId, call, key].join(DASHBOARD_IDEMPOTENCY_SEPARATOR),
    ),
    ports.hash(JSON.stringify({ ...input, [DASHBOARD_IDEMPOTENCY_FIELD]: undefined })),
  ])
  const now = ports.now()
  const first: DashboardIdempotencyRow = {
    id,
    workspaceId,
    createdAt: now,
    updatedAt: now,
    count: 1,
    fingerprint,
    answer: null,
  }
  const collection = DASHBOARD_COLLECTIONS.IDEMPOTENCY
  let again: string | null = null
  if (!(await store.insert(collection, first))) {
    const held = await store.get(collection, workspaceId, id)
    if (held && !isOver(ports, held, now)) {
      const isSame = held.fingerprint === fingerprint
      const doubted = doubtedIn(held.answer)
      if (!isSame && !doubted) throw refused(DASHBOARD_REFUSALS.IDEMPOTENCY_MISMATCH)
      if (held.answer === null) throw refused(DASHBOARD_REFUSALS.IDEMPOTENCY_BUSY)
      if (!doubted) {
        context.replayed?.()
        return { ...once<Answer>(), replayed: JSON.parse(held.answer) as Answer, dedupe: id }
      }
      if (isSame) again = doubted
    }
    const mine = held ? await takenOver(store, held, first) : await store.insert(collection, first)
    if (!mine) throw refused(DASHBOARD_REFUSALS.IDEMPOTENCY_BUSY)
  }

  const kept = async (answer: Answer | DashboardIdempotencyDoubt): Promise<void> => {
    const row = { ...first, updatedAt: ports.now(), answer: JSON.stringify(answer) }
    await retried(ports, () => store.put(collection, row)).catch((cause: unknown) => {
      log.error('idempotency_answer_unkept', { workspaceId, call, cause })
    })
  }

  return {
    replayed: null,
    again,
    dedupe: id,
    keep: kept,
    doubt: (emailId) => kept({ doubted: emailId }),
    drop: async () => {
      await store.remove(collection, workspaceId, id)
    },
  }
}

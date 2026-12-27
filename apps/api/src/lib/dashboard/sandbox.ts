import {
  DASHBOARD_LIMIT_IDS,
  DASHBOARD_USAGE_FIELD,
} from '#api/constants/dashboard'
import { DASHBOARD_PLATFORM_EVENT_STATUSES } from '#api/constants/dashboard-platform'
import { DASHBOARD_REFUSAL_DETAILS } from '#api/constants/dashboard-refusals'
import {
  DASHBOARD_SANDBOX_ADDRESS,
  DASHBOARD_SANDBOX_DOMAIN,
  DASHBOARD_SANDBOX_EVENT_SEPARATOR,
  DASHBOARD_SANDBOX_FOREIGN_DOMAIN,
  DASHBOARD_SANDBOX_FOREIGN_OUTCOMES,
  DASHBOARD_SANDBOX_GRACE_MS,
  DASHBOARD_SANDBOX_LABEL,
  DASHBOARD_SANDBOX_LEASE_MS,
  DASHBOARD_SANDBOX_ORDER,
  DASHBOARD_SANDBOX_ORPHAN_MS,
  DASHBOARD_SANDBOX_RUNS_PER_TICK,
  DASHBOARD_SANDBOX_STEPS,
  DASHBOARD_SANDBOX_TICK_MS,
  DASHBOARD_SANDBOX_USAGE,
  dashboardSandboxAddress,
} from '#api/constants/dashboard-sandbox'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EMAIL_STATUSES,
  DASHBOARD_MODES,
  DASHBOARD_REFUSALS,
  DASHBOARD_SANDBOX_OUTCOMES,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_LOOKUP_LANES } from '#api/constants/dashboard-trips'
import { valuesOf } from '#api/constants/sets'
import { emailMoved } from '#api/lib/dashboard/email-move'
import { recipientsOf } from '#api/lib/dashboard/email-shape'
import { refused, refusedBecause } from '#api/lib/dashboard/errors'
import { inLanes } from '#api/lib/dashboard/lanes'
import { planLimitsOf, workspaceNow } from '#api/lib/dashboard/plan-usage'
import { senderDomainName } from '#api/lib/dashboard/sender'
import { handBack, takeTurns } from '#api/lib/dashboard/turns'
import type {
  DashboardContext,
  DashboardEmailRow,
  DashboardOutgoing,
  DashboardPorts,
  DashboardSandboxName,
  DashboardSandboxRunRow,
  DashboardSandboxStaged,
  DashboardSandboxStep,
  DashboardSendingDomain,
  DashboardStore,
  DashboardTransportResult,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardSandboxOutcome } from '#api/types/types/dashboard-sets'

const nameOf = (address: string): DashboardSandboxName | null => {
  const match = DASHBOARD_SANDBOX_ADDRESS.exec(address.trim().toLowerCase())
  const [local = '', domain = ''] = match ? [match[1], match[2]] : []
  if (!local || !domain) return null
  return { name: local.split(DASHBOARD_SANDBOX_LABEL)[0] ?? '', domain }
}

const outcomeNamed = (
  name: string,
  among: readonly DashboardSandboxOutcome[],
): DashboardSandboxOutcome | null => among.find((outcome) => outcome === name) ?? null

export const sandboxAddressKnown = (address: string): boolean => {
  const named = nameOf(address)
  if (!named || named.domain !== DASHBOARD_SANDBOX_DOMAIN) return true
  return outcomeNamed(named.name, valuesOf(DASHBOARD_SANDBOX_OUTCOMES)) !== null
}

export const sandboxOutcomeOf = (address: string): DashboardSandboxOutcome | null => {
  const named = nameOf(address)
  if (!named) return null
  if (named.domain === DASHBOARD_SANDBOX_DOMAIN) {
    return (
      outcomeNamed(named.name, valuesOf(DASHBOARD_SANDBOX_OUTCOMES)) ??
      DASHBOARD_SANDBOX_OUTCOMES.FAILED
    )
  }
  if (named.domain === DASHBOARD_SANDBOX_FOREIGN_DOMAIN) {
    return outcomeNamed(named.name, DASHBOARD_SANDBOX_FOREIGN_OUTCOMES)
  }
  return null
}

const everyoneOf = (email: DashboardEmailRow): string[] => [...email.to, ...email.cc, ...email.bcc]

export const sandboxModeOf = (context: DashboardContext, everyone: string[]) => {
  const unknown = everyone.find((address) => !sandboxAddressKnown(address))
  if (unknown) {
    throw refusedBecause(
      DASHBOARD_REFUSALS.SANDBOX_ADDRESS,
      valuesOf(DASHBOARD_SANDBOX_OUTCOMES).map(dashboardSandboxAddress).join(', '),
    )
  }
  if (context.actor.mode === DASHBOARD_MODES.TEST) return DASHBOARD_MODES.TEST
  const outcomes = everyone.map(sandboxOutcomeOf)
  const tests = outcomes.filter((outcome) => outcome !== null).length
  if (tests === 0) return DASHBOARD_MODES.LIVE
  if (tests < outcomes.length) throw refused(DASHBOARD_REFUSALS.SANDBOX_MIXED)
  return DASHBOARD_MODES.TEST
}

export const sandboxDomainOf = async (
  context: DashboardContext,
  from: string,
): Promise<DashboardSendingDomain> => {
  const name = senderDomainName(from)
  if (!name) throw refused(DASHBOARD_REFUSALS.EMAIL_DOMAIN_MISSING)
  const [row] = await context.store.rows(DASHBOARD_COLLECTIONS.DOMAINS, {
    workspaceId: context.actor.workspaceId,
    filters: { name },
    limit: 1,
    offset: 0,
  })
  if (context.actor.domainId && context.actor.domainId !== row?.id) {
    throw refused(DASHBOARD_REFUSALS.KEY_DOMAIN)
  }
  return row ?? { name, openTracking: false, clickTracking: false }
}

export const sandboxRoomOf = (row: DashboardWorkspaceRow): number => {
  const limit = planLimitsOf(row)[DASHBOARD_LIMIT_IDS.TRANSACTIONAL]
  if (limit === undefined) return Number.POSITIVE_INFINITY
  return Math.max(0, limit - (row.usage[DASHBOARD_SANDBOX_USAGE] ?? 0))
}

export const refuseWhenSandboxSpent = (row: DashboardWorkspaceRow, amount: number): void => {
  if (amount > sandboxRoomOf(row)) throw refused(DASHBOARD_REFUSALS.SANDBOX_LIMIT)
}

const refusal = (detail: string): DashboardTransportResult => ({
  accepted: false,
  detail,
  providerId: null,
})

const runOf = (letter: DashboardOutgoing, now: number): DashboardSandboxRunRow => ({
  id: letter.email.id,
  workspaceId: letter.email.workspaceId,
  createdAt: now,
  updatedAt: now,
  dueAt: letter.email.scheduledAt ?? now + DASHBOARD_SANDBOX_GRACE_MS,
})

const stagedOf = (letter: DashboardOutgoing): DashboardSandboxStaged => ({
  letter: { ...letter, email: { ...letter.email, mode: DASHBOARD_MODES.TEST } },
  result: {
    accepted: true,
    detail: '',
    providerId: null,
    status: DASHBOARD_EMAIL_STATUSES.QUEUED,
  },
})

export const sandboxDrawn = async (
  store: DashboardStore,
  ports: DashboardPorts,
  workspaceId: string,
  count: number,
): Promise<void> => {
  await store.adjust(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId, {
    at: ports.now(),
    add: { [`${DASHBOARD_USAGE_FIELD}.${DASHBOARD_SANDBOX_USAGE}`]: count },
  })
}

const testLetter = (letter: DashboardOutgoing): boolean | null => {
  if (letter.email.mode === DASHBOARD_MODES.TEST) return true
  const outcomes = everyoneOf(letter.email).map(sandboxOutcomeOf)
  const tests = outcomes.filter((outcome) => outcome !== null).length
  if (tests === 0) return false
  return tests === outcomes.length ? true : null
}

export const sandboxStaged = async (
  store: DashboardStore,
  ports: DashboardPorts,
  letters: DashboardOutgoing[],
): Promise<DashboardSandboxStaged[]> => {
  const kinds = letters.map(testLetter)
  if (kinds.every((kind) => kind === false)) {
    return letters.map((letter) => ({ letter, result: null }))
  }
  const now = ports.now()
  const rooms = new Map<string, number>()
  const used = new Map<string, number>()
  const runs: DashboardSandboxRunRow[] = []
  const staged: DashboardSandboxStaged[] = []
  for (const [index, letter] of letters.entries()) {
    const kind = kinds[index]
    if (kind === false) {
      staged.push({ letter, result: null })
      continue
    }
    if (kind === null) {
      staged.push({
        letter,
        result: refusal(DASHBOARD_REFUSAL_DETAILS[DASHBOARD_REFUSALS.SANDBOX_MIXED].message),
      })
      continue
    }
    const { workspaceId } = letter.email
    if (letter.drawn) {
      runs.push(runOf(letter, now))
      staged.push(stagedOf(letter))
      continue
    }
    if (!rooms.has(workspaceId)) {
      const workspace = await workspaceNow(store, now, workspaceId)
      rooms.set(workspaceId, workspace ? sandboxRoomOf(workspace) : Number.POSITIVE_INFINITY)
    }
    const count = recipientsOf(letter.email)
    const room = rooms.get(workspaceId) ?? 0
    if (count > room) {
      staged.push({
        letter,
        result: refusal(DASHBOARD_REFUSAL_DETAILS[DASHBOARD_REFUSALS.SANDBOX_LIMIT].message),
      })
      continue
    }
    rooms.set(workspaceId, room - count)
    used.set(workspaceId, (used.get(workspaceId) ?? 0) + count)
    runs.push(runOf(letter, now))
    staged.push(stagedOf(letter))
  }
  await Promise.all([
    runs.length > 0 && store.putMany(DASHBOARD_COLLECTIONS.SANDBOX_RUNS, runs),
    ...[...used].map(([workspaceId, total]) => sandboxDrawn(store, ports, workspaceId, total)),
  ])
  return staged
}

export const sandboxStepsOf = (email: DashboardEmailRow): DashboardSandboxStep[] => {
  const named = new Set(
    everyoneOf(email).map(
      (address) => sandboxOutcomeOf(address) ?? DASHBOARD_SANDBOX_OUTCOMES.DELIVERED,
    ),
  )
  const steps: DashboardSandboxStep[] = []
  for (const outcome of DASHBOARD_SANDBOX_ORDER) {
    if (!named.has(outcome)) continue
    for (const step of DASHBOARD_SANDBOX_STEPS[outcome]) {
      if (!steps.some((played) => played.type === step.type)) steps.push(step)
    }
  }
  return steps
}

const runSettled = async (
  store: DashboardStore,
  ports: DashboardPorts,
  run: DashboardSandboxRunRow,
): Promise<void> => {
  const now = ports.now()
  const email = await store.get(DASHBOARD_COLLECTIONS.EMAILS, run.workspaceId, run.id)
  if (!email) {
    if (now - run.createdAt > DASHBOARD_SANDBOX_ORPHAN_MS) {
      await store.remove(DASHBOARD_COLLECTIONS.SANDBOX_RUNS, run.workspaceId, run.id)
      return
    }
    await store.adjust(DASHBOARD_COLLECTIONS.SANDBOX_RUNS, run.workspaceId, run.id, {
      at: now,
      set: { dueAt: now + DASHBOARD_SANDBOX_GRACE_MS },
    })
    return
  }
  const waiting =
    email.status === DASHBOARD_EMAIL_STATUSES.SCHEDULED &&
    email.scheduledAt !== null &&
    email.scheduledAt > now
  if (waiting) {
    await store.adjust(DASHBOARD_COLLECTIONS.SANDBOX_RUNS, run.workspaceId, run.id, {
      at: now,
      set: { dueAt: email.scheduledAt },
    })
    return
  }
  const open =
    email.mode === DASHBOARD_MODES.TEST &&
    (email.status === DASHBOARD_EMAIL_STATUSES.QUEUED ||
      email.status === DASHBOARD_EMAIL_STATUSES.SCHEDULED)
  if (open) {
    let row: DashboardEmailRow | null = email
    for (const step of sandboxStepsOf(email)) {
      const status = DASHBOARD_PLATFORM_EVENT_STATUSES[step.type]
      if (!status) continue
      if (!row) break
      row = await emailMoved(store, ports, row, {
        id: `${email.id}${DASHBOARD_SANDBOX_EVENT_SEPARATOR}${step.type}`,
        type: step.type,
        status,
        at: now,
        detail: step.detail,
        recipients: 1,
      })
    }
  }
  await store.remove(DASHBOARD_COLLECTIONS.SANDBOX_RUNS, run.workspaceId, run.id)
}

export const settleSandboxEmails = async (
  store: DashboardStore,
  ports: DashboardPorts,
  emails: DashboardEmailRow[],
): Promise<void> => {
  const going = emails.filter(
    ({ mode, status }) =>
      mode === DASHBOARD_MODES.TEST && status !== DASHBOARD_EMAIL_STATUSES.SCHEDULED,
  )
  const runs = await Promise.all(
    [...new Set(going.map(({ workspaceId }) => workspaceId))].map((workspaceId) =>
      store.getMany(
        DASHBOARD_COLLECTIONS.SANDBOX_RUNS,
        workspaceId,
        going.flatMap((email) => (email.workspaceId === workspaceId ? [email.id] : [])),
      ),
    ),
  )
  await inLanes(runs.flat(), DASHBOARD_LOOKUP_LANES, (run) => runSettled(store, ports, run))
}

export const sandboxSettling = (context: DashboardContext, emails: DashboardEmailRow[]) => {
  const work = settleSandboxEmails(context.store, context.ports, emails)
  if (!context.defer) return work
  context.defer(work)
  return Promise.resolve()
}

export const moveSandboxRun = async (
  store: DashboardStore,
  ports: DashboardPorts,
  email: DashboardEmailRow,
): Promise<void> => {
  if (email.mode !== DASHBOARD_MODES.TEST) return
  const now = ports.now()
  await store.put(DASHBOARD_COLLECTIONS.SANDBOX_RUNS, {
    id: email.id,
    workspaceId: email.workspaceId,
    createdAt: now,
    updatedAt: now,
    dueAt: email.scheduledAt ?? now,
  })
}

export const dropSandboxRun = async (
  store: DashboardStore,
  email: DashboardEmailRow,
): Promise<void> => {
  if (email.mode !== DASHBOARD_MODES.TEST) return
  await store.remove(DASHBOARD_COLLECTIONS.SANDBOX_RUNS, email.workspaceId, email.id)
}

export const advanceSandbox = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<number> => {
  const now = ports.now()
  const due = await store.claimDue(
    DASHBOARD_COLLECTIONS.SANDBOX_RUNS,
    now,
    now + DASHBOARD_SANDBOX_LEASE_MS,
    DASHBOARD_SANDBOX_RUNS_PER_TICK,
  )
  const left = await takeTurns(
    due,
    { lanes: 1, until: now + DASHBOARD_SANDBOX_TICK_MS, now: ports.now },
    (run) => runSettled(store, ports, run),
  )
  await handBack(store, DASHBOARD_COLLECTIONS.SANDBOX_RUNS, left, ports.now)
  return due.length - left.length
}

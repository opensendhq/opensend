import { DASHBOARD_AGENT_LANES, DASHBOARD_AGENT_TICK_MS } from '#api/constants/dashboard-inbox-agent'
import {
  DASHBOARD_INBOX_DIRECTIONS,
  DASHBOARD_INBOX_FOLDERS,
  DASHBOARD_INBOX_HEADERS_LATER_MS,
  DASHBOARD_INBOX_LANES,
  DASHBOARD_INBOX_LEASE_MS,
  DASHBOARD_INBOX_PER_TICK,
  DASHBOARD_INBOX_STEPS,
  DASHBOARD_INBOX_TICK_MS,
  DASHBOARD_TRASH_PER_TICK,
} from '#api/constants/dashboard-inboxes'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { agentRan } from '#api/lib/dashboard/inbox-agent'
import { arrivalTried, emailJoined } from '#api/lib/dashboard/inbox-join'
import { inboxEmptied, threadErased } from '#api/lib/dashboard/inbox-remove'
import { tellerFrom } from '#api/lib/dashboard/teller'
import { handBack, takeTurns } from '#api/lib/dashboard/turns'
import type { DashboardPorts, DashboardStore } from '#api/types/interfaces/dashboard'
import type { DashboardInboxEmailRow } from '#api/types/interfaces/dashboard-inboxes'
import type { DashboardInboxStep } from '#api/types/types/dashboard-inboxes'

const lineOf = ({ threadId, inboxId }: DashboardInboxEmailRow): string => threadId || inboxId

const emailAdvanced = async (
  store: DashboardStore,
  ports: DashboardPorts,
  link: DashboardInboxEmailRow,
): Promise<void> => {
  const inbox = await store.get(DASHBOARD_COLLECTIONS.INBOXES, link.workspaceId, link.inboxId)
  if (!inbox) {
    await inboxEmptied(store, ports, { id: link.inboxId, workspaceId: link.workspaceId })
    return
  }
  const teller = tellerFrom(store, ports)
  if (link.step === DASHBOARD_INBOX_STEPS.AGENT) {
    await agentRan(teller, inbox, link)
  } else if (link.direction === DASHBOARD_INBOX_DIRECTIONS.INBOUND) {
    await arrivalTried(teller, inbox, link, DASHBOARD_INBOX_HEADERS_LATER_MS)
  } else {
    await emailJoined(teller, inbox, link)
  }
}

const stepsAdvanced = async (
  store: DashboardStore,
  ports: DashboardPorts,
  step: DashboardInboxStep,
  lanes: number,
  tickMs: number,
): Promise<number> => {
  const { INBOX_EMAILS } = DASHBOARD_COLLECTIONS
  const now = ports.now()
  const due = await store.claimDue(
    INBOX_EMAILS,
    now,
    now + DASHBOARD_INBOX_LEASE_MS,
    DASHBOARD_INBOX_PER_TICK,
    step,
  )
  const left = await takeTurns(
    due,
    { lanes, until: now + tickMs, now: ports.now },
    (link) => emailAdvanced(store, ports, link),
    lineOf,
  )
  await handBack(store, INBOX_EMAILS, left, ports.now)
  return due.length - left.length
}

export const advanceInboxes = (store: DashboardStore, ports: DashboardPorts): Promise<number> =>
  stepsAdvanced(
    store,
    ports,
    DASHBOARD_INBOX_STEPS.JOIN,
    DASHBOARD_INBOX_LANES,
    DASHBOARD_INBOX_TICK_MS,
  )

export const askInboxAgents = (store: DashboardStore, ports: DashboardPorts): Promise<number> =>
  stepsAdvanced(
    store,
    ports,
    DASHBOARD_INBOX_STEPS.AGENT,
    DASHBOARD_AGENT_LANES,
    DASHBOARD_AGENT_TICK_MS,
  )

export const emptyTrash = async (store: DashboardStore, ports: DashboardPorts): Promise<number> => {
  const now = ports.now()
  const due = await store.claimDue(
    DASHBOARD_COLLECTIONS.INBOX_THREADS,
    now,
    now + DASHBOARD_INBOX_LEASE_MS,
    DASHBOARD_TRASH_PER_TICK,
  )
  const left = await takeTurns(
    due.filter(({ folder }) => folder === DASHBOARD_INBOX_FOLDERS.TRASH),
    { lanes: 1, until: now + DASHBOARD_INBOX_TICK_MS, now: ports.now },
    (thread) => threadErased(store, ports, thread, { folder: thread.folder }),
  )
  await handBack(store, DASHBOARD_COLLECTIONS.INBOX_THREADS, left, ports.now)
  return due.length - left.length
}

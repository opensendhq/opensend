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

const waitsForAgent = ({ step }: DashboardInboxEmailRow): boolean =>
  step === DASHBOARD_INBOX_STEPS.AGENT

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
  if (waitsForAgent(link)) {
    await agentRan(teller, inbox, link)
  } else if (link.direction === DASHBOARD_INBOX_DIRECTIONS.INBOUND) {
    await arrivalTried(teller, inbox, link, DASHBOARD_INBOX_HEADERS_LATER_MS)
  } else {
    await emailJoined(teller, inbox, link)
  }
}

export const advanceInboxes = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<number> => {
  const now = ports.now()
  const due = await store.claimDue(
    DASHBOARD_COLLECTIONS.INBOX_EMAILS,
    now,
    now + DASHBOARD_INBOX_LEASE_MS,
    DASHBOARD_INBOX_PER_TICK,
  )
  const advance = (link: DashboardInboxEmailRow): Promise<void> => emailAdvanced(store, ports, link)
  const unjoined = await takeTurns(
    due.filter((link) => !waitsForAgent(link)),
    { lanes: DASHBOARD_INBOX_LANES, until: now + DASHBOARD_INBOX_TICK_MS, now: ports.now },
    advance,
    lineOf,
  )
  const unasked = await takeTurns(
    due.filter(waitsForAgent),
    {
      lanes: DASHBOARD_AGENT_LANES,
      until: ports.now() + DASHBOARD_AGENT_TICK_MS,
      now: ports.now,
    },
    advance,
    lineOf,
  )
  const left = [...unjoined, ...unasked]
  await handBack(store, DASHBOARD_COLLECTIONS.INBOX_EMAILS, left, ports.now)
  return due.length - left.length
}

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

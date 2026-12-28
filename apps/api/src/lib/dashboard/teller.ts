import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_ID_PREFIXES } from '#api/constants/dashboard-sets'
import { retried } from '#api/lib/dashboard/retried'
import { enabledWebhooks, tellWebhooks } from '#api/lib/dashboard/webhook-delivery'
import { createLog } from '#api/lib/log'
import type {
  DashboardContext,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardTeller, DashboardToldEvent } from '#api/types/interfaces/dashboard-teller'
import type { DashboardDefer } from '#api/types/types/dashboard'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const tellerOf = (context: DashboardContext): DashboardTeller => ({
  store: context.store,
  ports: context.ports,
  defer: context.defer,
})

export const tellerFrom = (
  store: DashboardStore,
  ports: DashboardPorts,
  defer?: DashboardDefer,
): DashboardTeller => ({ store, ports, defer })

const deliveredAll = async (
  { store, ports }: DashboardTeller,
  workspaceId: string,
  events: Required<DashboardToldEvent>[],
): Promise<void> => {
  const hooks = await enabledWebhooks(store, workspaceId)
  for (const { type, id, data } of events) await tellWebhooks(store, ports, hooks, type, id, data)
}

const eventsTold = async (
  teller: DashboardTeller,
  workspaceId: string,
  read: () => Promise<DashboardToldEvent[]>,
): Promise<void> => {
  const { ports } = teller
  const events = (await retried(ports, read)).map((event) => ({
    ...event,
    id: event.id ?? ports.id(DASHBOARD_ID_PREFIXES.EVENT),
  }))
  if (events.length > 0) await retried(ports, () => deliveredAll(teller, workspaceId, events))
}

export const toldFrom = async (
  teller: DashboardTeller,
  workspaceId: string,
  read: () => Promise<DashboardToldEvent[]>,
): Promise<void> => {
  const work = eventsTold(teller, workspaceId, read).catch((cause: unknown) => {
    log.error('change_event_failed', {
      workspaceId,
      error: cause instanceof Error ? cause.message : String(cause),
    })
  })
  if (teller.defer) teller.defer(work)
  else await work
}

export const told = async (
  teller: DashboardTeller,
  workspaceId: string,
  events: DashboardToldEvent[],
): Promise<void> => {
  if (events.length > 0) await toldFrom(teller, workspaceId, async () => events)
}

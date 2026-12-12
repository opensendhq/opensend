import { DASHBOARD_LOG_SCOPE } from '#api/constants/dashboard'
import { DASHBOARD_ID_PREFIXES } from '#api/constants/dashboard-sets'
import { emitWebhookEvent } from '#api/lib/dashboard/webhook-delivery'
import { createLog } from '#api/lib/log'
import type {
  DashboardContext,
  DashboardPorts,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardTeller, DashboardToldEvent } from '#api/types/interfaces/dashboard-teller'

const log = createLog(DASHBOARD_LOG_SCOPE)

export const tellerOf = (context: DashboardContext): DashboardTeller => ({
  store: context.store,
  ports: context.ports,
  defer: context.defer,
})

export const tellerFrom = (store: DashboardStore, ports: DashboardPorts): DashboardTeller => ({
  store,
  ports,
})

const deliveredAll = async (
  teller: DashboardTeller,
  workspaceId: string,
  events: DashboardToldEvent[],
): Promise<void> => {
  for (const event of events) {
    await emitWebhookEvent(
      teller.store,
      teller.ports,
      workspaceId,
      event.type,
      event.id ?? teller.ports.id(DASHBOARD_ID_PREFIXES.EVENT),
      event.data,
    )
  }
}

export const told = async (
  teller: DashboardTeller,
  workspaceId: string,
  events: DashboardToldEvent[],
): Promise<void> => {
  if (events.length === 0) return
  const work = deliveredAll(teller, workspaceId, events).catch((cause: unknown) => {
    log.error('change_event_failed', {
      workspaceId,
      error: cause instanceof Error ? cause.message : String(cause),
    })
  })
  if (teller.defer) teller.defer(work)
  else await work
}

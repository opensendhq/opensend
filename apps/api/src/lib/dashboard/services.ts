import { DASHBOARD_PLATFORM_LINK_ID } from '#api/constants/dashboard-platform'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_PLATFORM_LINK_STATES,
  DASHBOARD_SERVICE_IDS,
  DASHBOARD_SERVICE_STATES,
} from '#api/constants/dashboard-sets'
import { imageHostOf } from '#api/lib/dashboard/image-rows'
import type { DashboardContext, DashboardServiceReport } from '#api/types/interfaces/dashboard'
import type { DashboardServiceState } from '#api/types/types/dashboard-sets'

const connected = (port: unknown): DashboardServiceState =>
  port ? DASHBOARD_SERVICE_STATES.OK : DASHBOARD_SERVICE_STATES.OFF

export const servicesOf = async (context: DashboardContext): Promise<DashboardServiceReport[]> => {
  const { ports, store, actor } = context
  const link = ports.deliver
    ? await store.get(
        DASHBOARD_COLLECTIONS.PLATFORM_LINKS,
        actor.workspaceId,
        DASHBOARD_PLATFORM_LINK_ID,
      )
    : null
  const refused = link?.state === DASHBOARD_PLATFORM_LINK_STATES.REFUSED
  const sending = !ports.deliver
    ? DASHBOARD_SERVICE_STATES.OFF
    : refused
      ? DASHBOARD_SERVICE_STATES.DOWN
      : DASHBOARD_SERVICE_STATES.OK
  const receiving = ports.sendsOnly
    ? DASHBOARD_SERVICE_STATES.OFF
    : sending === DASHBOARD_SERVICE_STATES.OK && link?.refusal
      ? DASHBOARD_SERVICE_STATES.DEGRADED
      : sending
  return [
    { id: DASHBOARD_SERVICE_IDS.API, state: DASHBOARD_SERVICE_STATES.OK },
    { id: DASHBOARD_SERVICE_IDS.SENDING, state: sending },
    { id: DASHBOARD_SERVICE_IDS.RECEIVING, state: receiving },
    { id: DASHBOARD_SERVICE_IDS.WEBHOOKS, state: DASHBOARD_SERVICE_STATES.OK },
    { id: DASHBOARD_SERVICE_IDS.PAYMENTS, state: connected(ports.billing) },
    { id: DASHBOARD_SERVICE_IDS.ASSISTANT, state: connected(ports.model) },
    { id: DASHBOARD_SERVICE_IDS.IMAGES, state: connected(imageHostOf(ports)) },
  ]
}

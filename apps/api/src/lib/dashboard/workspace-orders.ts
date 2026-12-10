import { DASHBOARD_ORDER_USER_FIELD } from '#api/constants/dashboard'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { changeBilling } from '#api/lib/dashboard/billing'
import { billingNoticed } from '#api/lib/dashboard/notices'
import { openedWorkspace, ownerOf, slugOf } from '#api/lib/dashboard/membership'
import { keptPicture } from '#api/lib/dashboard/pictures'
import type {
  DashboardBillingChange,
  DashboardPorts,
  DashboardSessionUser,
  DashboardStore,
  DashboardWorkspaceOrderRow,
} from '#api/types/interfaces/dashboard'

export const orderOf = async (
  store: DashboardStore,
  userId: string,
): Promise<DashboardWorkspaceOrderRow | null> => {
  const [order] = await store.findMany(
    DASHBOARD_COLLECTIONS.WORKSPACE_ORDERS,
    DASHBOARD_ORDER_USER_FIELD,
    userId,
  )
  return order ?? null
}

const pictureOfOrder = async (
  ports: DashboardPorts,
  order: DashboardWorkspaceOrderRow,
): Promise<string | null> => {
  if (!order.image) return null
  try {
    return await keptPicture(ports, order.id, order.image)
  } catch {
    return null
  }
}

export const openOrderedWorkspace = async (
  store: DashboardStore,
  ports: DashboardPorts,
  change: DashboardBillingChange,
): Promise<boolean> => {
  if (!change.active || !change.planId) return false
  const order = await store.get(
    DASHBOARD_COLLECTIONS.WORKSPACE_ORDERS,
    change.workspaceId,
    change.workspaceId,
  )
  if (!order) return false
  const offer = DASHBOARD_PLANS[change.planId]
  const user: DashboardSessionUser = {
    id: order.userId,
    name: order.userName,
    email: order.email,
    image: null,
    twoFactor: order.twoFactor,
  }
  const known = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, order.id, order.id)
  if (!known) {
    await store.put(
      DASHBOARD_COLLECTIONS.WORKSPACES,
      openedWorkspace(ports, user, {
        id: order.id,
        name: order.name,
        slug: slugOf(order.name) || order.id,
        image: await pictureOfOrder(ports, order),
        named: true,
        plan: { id: offer.id, name: offer.name, limits: offer.limits },
      }),
    )
  }
  await store.put(DASHBOARD_COLLECTIONS.MEMBERS, ownerOf(ports, user, order.id, order.memberId))
  await store.remove(DASHBOARD_COLLECTIONS.WORKSPACE_ORDERS, order.workspaceId, order.id)
  return true
}

export const settleBillingChange = async (
  store: DashboardStore,
  ports: DashboardPorts,
  change: DashboardBillingChange,
): Promise<boolean> => {
  const opened = await openOrderedWorkspace(store, ports, change)
  const outcome = await changeBilling(store, ports.now(), change)
  if (outcome) await billingNoticed(store, ports, outcome, opened)
  return opened || outcome !== null
}

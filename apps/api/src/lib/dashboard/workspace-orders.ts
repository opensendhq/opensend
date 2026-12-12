import { DASHBOARD_LOG_SCOPE, DASHBOARD_ORDER_USER_FIELD } from '#api/constants/dashboard'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { DASHBOARD_COLLECTIONS } from '#api/constants/dashboard-sets'
import { changeBilling } from '#api/lib/dashboard/billing'
import { billingNoticed } from '#api/lib/dashboard/notices'
import {
  membershipsOf,
  openedWorkspace,
  ownerOf,
  slugOf,
} from '#api/lib/dashboard/membership'
import { keptPicture } from '#api/lib/dashboard/pictures'
import { createLog } from '#api/lib/log'
import type {
  DashboardBillingChange,
  DashboardPorts,
  DashboardSessionUser,
  DashboardStore,
  DashboardWorkspaceOrderRow,
} from '#api/types/interfaces/dashboard'

const log = createLog(DASHBOARD_LOG_SCOPE)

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

const lateOrderOf = async (
  store: DashboardStore,
  ports: DashboardPorts,
  change: DashboardBillingChange,
): Promise<DashboardWorkspaceOrderRow | null> => {
  const asked = change.order
  if (!asked || !change.planId) return null
  const known = await store.get(
    DASHBOARD_COLLECTIONS.WORKSPACES,
    change.workspaceId,
    change.workspaceId,
  )
  if (known) return null
  const [member] = await membershipsOf(store, asked.userId)
  if (!member) {
    log.warn('billing_order_orphaned', { workspaceId: change.workspaceId })
    return null
  }
  const now = ports.now()
  return {
    id: change.workspaceId,
    workspaceId: change.workspaceId,
    createdAt: now,
    updatedAt: now,
    userId: asked.userId,
    userName: member.name,
    email: member.email,
    twoFactor: member.twoFactor === true,
    memberId: asked.memberId,
    name: asked.name,
    image: null,
    planId: change.planId,
    interval: change.interval,
  }
}

export const openOrderedWorkspace = async (
  store: DashboardStore,
  ports: DashboardPorts,
  change: DashboardBillingChange,
): Promise<boolean> => {
  if (!change.active || !change.planId) return false
  const stored = await store.get(
    DASHBOARD_COLLECTIONS.WORKSPACE_ORDERS,
    change.workspaceId,
    change.workspaceId,
  )
  const order = stored ?? (await lateOrderOf(store, ports, change))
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
  if (stored) {
    await store.remove(DASHBOARD_COLLECTIONS.WORKSPACE_ORDERS, stored.workspaceId, stored.id)
  }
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

import { DASHBOARD_LOG_SCOPE, DASHBOARD_ORDER_USER_FIELD } from '#api/constants/dashboard'
import { DASHBOARD_PLANS } from '#api/constants/dashboard-plans'
import { DASHBOARD_COLLECTIONS, DASHBOARD_MEMBER_ROLES } from '#api/constants/dashboard-sets'
import { changeBilling } from '#api/lib/dashboard/billing'
import { invoiceNoticed } from '#api/lib/dashboard/billing-notices'
import {
  membershipsOf,
  openedWorkspace,
  ownerOf,
  slugOf,
} from '#api/lib/dashboard/membership'
import { keptPictureFile } from '#api/lib/dashboard/pictures'
import { planNewsLeft, planNewsTold } from '#api/lib/dashboard/plan-news'
import { retried } from '#api/lib/dashboard/retried'
import { workspacePictureCounted } from '#api/lib/dashboard/workspace-picture'
import { createLog } from '#api/lib/log'
import type { DashboardStorageEntry } from '#api/types/interfaces/dashboard-storage'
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
): Promise<Omit<DashboardStorageEntry, 'id'> | null> => {
  if (!order.image) return null
  try {
    return await keptPictureFile(ports, order.id, order.image)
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
  if (!asked) return null
  const [known, owners] = await Promise.all([
    store.get(DASHBOARD_COLLECTIONS.WORKSPACES, change.workspaceId, change.workspaceId),
    store.rows(DASHBOARD_COLLECTIONS.MEMBERS, {
      workspaceId: change.workspaceId,
      filters: { role: DASHBOARD_MEMBER_ROLES.OWNER },
      limit: 1,
      offset: 0,
    }),
  ])
  if (known && owners.length > 0) return null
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
  if (!change.active) return false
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
    const picture = await pictureOfOrder(ports, order)
    const opened = await store.insert(
      DASHBOARD_COLLECTIONS.WORKSPACES,
      openedWorkspace(ports, user, {
        id: order.id,
        name: order.name,
        slug: slugOf(order.name) || order.id,
        image: picture?.key ?? null,
        named: true,
        plan: { id: offer.id, name: offer.name, limits: offer.limits },
      }),
    )
    if (opened && picture) {
      await workspacePictureCounted(store, ports.now(), order.id, picture)
    }
  }
  await store.insert(DASHBOARD_COLLECTIONS.MEMBERS, ownerOf(ports, user, order.id, order.memberId))
  return true
}

const strayPaymentTold = async (
  store: DashboardStore,
  { workspaceId, subscriptionId, active }: DashboardBillingChange,
): Promise<void> => {
  if (!active) return
  if (await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)) return
  log.error('billing_workspace_gone', { workspaceId, subscriptionId })
}

export const settleBillingChange = async (
  store: DashboardStore,
  ports: DashboardPorts,
  change: DashboardBillingChange,
): Promise<boolean> => {
  const { workspaceId } = change
  const [opened, untold] = await Promise.all([
    openOrderedWorkspace(store, ports, change),
    planNewsLeft(store, ports, workspaceId).then(
      () => null,
      (error: unknown) => ({ error }),
    ),
  ])
  const outcome = await changeBilling(store, ports.now(), change, opened)
  if (outcome) await planNewsTold(store, ports, outcome)
  await invoiceNoticed(store, ports, change)
  if (opened) {
    await retried(ports, () =>
      store.remove(DASHBOARD_COLLECTIONS.WORKSPACE_ORDERS, workspaceId, workspaceId),
    )
  }
  if (!outcome) await strayPaymentTold(store, change)
  if (untold) throw untold.error
  return outcome !== null || opened
}

import { nextMonthOf } from '#api/lib/dashboard/plan-usage'
import {
  DASHBOARD_EMAIL_AT,
  DASHBOARD_HOME_HASH_LENGTH,
  DASHBOARD_MEMBER_EMAIL_FIELD,
  DASHBOARD_MEMBER_USER_FIELD,
  DASHBOARD_SLUG_EDGES,
  DASHBOARD_SLUG_UNSAFE,
} from '#api/constants/dashboard'
import { dashboardHomeName } from '#api/constants/dashboard-auth'
import { DASHBOARD_UNSUBSCRIBE_PAGE } from '#api/constants/dashboard-defaults'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_MEMBER_STATUSES,
} from '#api/constants/dashboard-sets'
import type {
  DashboardMemberRow,
  DashboardPorts,
  DashboardSessionUser,
  DashboardStore,
} from '#api/types/interfaces/dashboard'

export const displayNameOf = (name: string, email: string): string =>
  name.trim() || email.split(DASHBOARD_EMAIL_AT)[0] || email

export const membershipsOf = async (
  store: DashboardStore,
  userId: string,
): Promise<DashboardMemberRow[]> =>
  (await store.findMany(DASHBOARD_COLLECTIONS.MEMBERS, DASHBOARD_MEMBER_USER_FIELD, userId)).filter(
    (member) => member.status === DASHBOARD_MEMBER_STATUSES.ACTIVE,
  )

export const acceptInvitations = async (
  store: DashboardStore,
  ports: DashboardPorts,
  user: DashboardSessionUser,
): Promise<number> => {
  const invited = (
    await store.findMany(DASHBOARD_COLLECTIONS.MEMBERS, DASHBOARD_MEMBER_EMAIL_FIELD, user.email)
  ).filter(
    (member) => member.status === DASHBOARD_MEMBER_STATUSES.INVITED && member.userId === null,
  )
  const now = ports.now()
  for (const member of invited) {
    await store.adjust(DASHBOARD_COLLECTIONS.MEMBERS, member.workspaceId, member.id, {
      at: now,
      set: {
        userId: user.id,
        name: displayNameOf(user.name, user.email),
        status: DASHBOARD_MEMBER_STATUSES.ACTIVE,
        lastActiveAt: now,
      },
    })
  }
  return invited.length
}

const slugOf = (name: string): string =>
  name.toLowerCase().replace(DASHBOARD_SLUG_UNSAFE, '-').replace(DASHBOARD_SLUG_EDGES, '')

export const ensureHome = async (
  store: DashboardStore,
  ports: DashboardPorts,
  user: DashboardSessionUser,
): Promise<string> => {
  const mark = (await ports.hash(user.id)).slice(0, DASHBOARD_HOME_HASH_LENGTH)
  const workspaceId = `${DASHBOARD_ID_PREFIXES.WORKSPACE}_${mark}`
  const now = ports.now()
  const name = displayNameOf(user.name, user.email)
  const known = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  if (!known) {
    await store.put(DASHBOARD_COLLECTIONS.WORKSPACES, {
      id: workspaceId,
      workspaceId,
      createdAt: now,
      updatedAt: now,
      name: dashboardHomeName(name),
      slug: slugOf(name) || mark,
      plan: { ...ports.starterPlan, renewsAt: nextMonthOf(now) },
      usage: {},
      unsubscribePage: DASHBOARD_UNSUBSCRIBE_PAGE,
      billingEmail: user.email,
      replyTo: '',
      hostImages: true,
    })
  }
  await store.put(DASHBOARD_COLLECTIONS.MEMBERS, {
    id: `${DASHBOARD_ID_PREFIXES.MEMBER}_${mark}`,
    workspaceId,
    createdAt: now,
    updatedAt: now,
    userId: user.id,
    name,
    email: user.email,
    role: DASHBOARD_MEMBER_ROLES.OWNER,
    status: DASHBOARD_MEMBER_STATUSES.ACTIVE,
    invitedBy: '',
    invitedAt: null,
    lastActiveAt: now,
  })
  return workspaceId
}

export const enterWorkspaces = async (
  store: DashboardStore,
  ports: DashboardPorts,
  user: DashboardSessionUser,
): Promise<DashboardMemberRow[]> => {
  await acceptInvitations(store, ports, user)
  const joined = await membershipsOf(store, user.id)
  if (joined.length > 0) return joined
  await ensureHome(store, ports, user)
  return membershipsOf(store, user.id)
}

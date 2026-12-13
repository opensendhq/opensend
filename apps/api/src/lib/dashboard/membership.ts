import { nextMonthOf, planLimitsOf, withServerLimits } from '#api/lib/dashboard/plan-usage'
import {
  DASHBOARD_DAY_MS,
  DASHBOARD_EMAIL_AT,
  DASHBOARD_HOME_HASH_LENGTH,
  DASHBOARD_INVITATION_DAYS,
  DASHBOARD_LIMIT_IDS,
  DASHBOARD_MEMBER_EMAIL_FIELD,
  DASHBOARD_MEMBER_USER_FIELD,
  DASHBOARD_ROLE_SCOPES,
  DASHBOARD_SLUG_EDGES,
  DASHBOARD_SLUG_UNSAFE,
} from '#api/constants/dashboard'
import { dashboardHomeName } from '#api/constants/dashboard-auth'
import { DASHBOARD_UNSUBSCRIBE_PAGE } from '#api/constants/dashboard-defaults'
import { DASHBOARD_MEMBER_NOTICES_ON } from '#api/constants/dashboard-notices'
import {
  DASHBOARD_COLLECTIONS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_MEMBER_STATUSES,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import type {
  DashboardMemberRow,
  DashboardOpenedWorkspace,
  DashboardPorts,
  DashboardSessionUser,
  DashboardStore,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardMemberRole } from '#api/types/types/dashboard-sets'

export const displayNameOf = (name: string, email: string): string =>
  name.trim() || email.split(DASHBOARD_EMAIL_AT)[0] || email

export const membershipsOf = async (
  store: DashboardStore,
  userId: string,
): Promise<DashboardMemberRow[]> =>
  (await store.findMany(DASHBOARD_COLLECTIONS.MEMBERS, DASHBOARD_MEMBER_USER_FIELD, userId)).filter(
    (member) => member.status === DASHBOARD_MEMBER_STATUSES.ACTIVE,
  )

export const roleMakesKeys = (role: DashboardMemberRole | null): boolean =>
  role !== null && DASHBOARD_ROLE_SCOPES[role].includes(DASHBOARD_SCOPES.API_KEYS_WRITE)

export const keyMakerOf = async (
  store: DashboardStore,
  workspaceId: string,
  userId: string,
): Promise<DashboardMemberRow | null> =>
  (await membershipsOf(store, userId)).find(
    (member) => member.workspaceId === workspaceId && roleMakesKeys(member.role),
  ) ?? null

export const invitationOpen = (member: DashboardMemberRow, now: number): boolean =>
  member.status === DASHBOARD_MEMBER_STATUSES.INVITED &&
  member.userId === null &&
  (member.invitedAt === null ||
    now < member.invitedAt + DASHBOARD_INVITATION_DAYS * DASHBOARD_DAY_MS)

const seatFree = async (store: DashboardStore, workspaceId: string): Promise<boolean> => {
  const workspace = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  if (!workspace) return false
  const limit = planLimitsOf(await withServerLimits(store, workspace))[DASHBOARD_LIMIT_IDS.MEMBERS]
  if (limit === undefined) return true
  const seated = await store.list(DASHBOARD_COLLECTIONS.MEMBERS, {
    workspaceId,
    filters: { status: DASHBOARD_MEMBER_STATUSES.ACTIVE },
    limit: 1,
    offset: 0,
  })
  return seated.total < limit
}

export const acceptInvitations = async (
  store: DashboardStore,
  ports: DashboardPorts,
  user: DashboardSessionUser,
): Promise<number> => {
  const now = ports.now()
  const invited = (
    await store.findMany(DASHBOARD_COLLECTIONS.MEMBERS, DASHBOARD_MEMBER_EMAIL_FIELD, user.email)
  ).filter((member) => invitationOpen(member, now))
  let joined = 0
  for (const member of invited) {
    if (!(await seatFree(store, member.workspaceId))) continue
    joined += 1
    await store.adjust(DASHBOARD_COLLECTIONS.MEMBERS, member.workspaceId, member.id, {
      at: now,
      set: {
        userId: user.id,
        name: displayNameOf(user.name, user.email),
        status: DASHBOARD_MEMBER_STATUSES.ACTIVE,
        lastActiveAt: now,
        twoFactor: user.twoFactor === true,
      },
    })
  }
  return joined
}

export const slugOf = (name: string): string =>
  name.toLowerCase().replace(DASHBOARD_SLUG_UNSAFE, '-').replace(DASHBOARD_SLUG_EDGES, '')

export const openedWorkspace = (
  ports: DashboardPorts,
  user: DashboardSessionUser,
  opened: DashboardOpenedWorkspace,
): DashboardWorkspaceRow => {
  const now = ports.now()
  return {
    id: opened.id,
    workspaceId: opened.id,
    createdAt: now,
    updatedAt: now,
    name: opened.name,
    slug: opened.slug,
    image: opened.image,
    named: opened.named,
    plan: { ...(opened.plan ?? ports.starterPlan), renewsAt: nextMonthOf(now) },
    usage: {},
    unsubscribePage: DASHBOARD_UNSUBSCRIBE_PAGE,
    billingEmail: user.email,
    replyTo: '',
    hostImages: true,
    requireTwoFactor: false,
  }
}

export const ownerOf = (
  ports: DashboardPorts,
  user: DashboardSessionUser,
  workspaceId: string,
  memberId: string,
): DashboardMemberRow => {
  const now = ports.now()
  return {
    id: memberId,
    workspaceId,
    createdAt: now,
    updatedAt: now,
    userId: user.id,
    name: displayNameOf(user.name, user.email),
    email: user.email,
    role: DASHBOARD_MEMBER_ROLES.OWNER,
    status: DASHBOARD_MEMBER_STATUSES.ACTIVE,
    invitedBy: '',
    invitedAt: null,
    lastActiveAt: now,
    twoFactor: user.twoFactor === true,
    notices: DASHBOARD_MEMBER_NOTICES_ON,
  }
}

export const ensureHome = async (
  store: DashboardStore,
  ports: DashboardPorts,
  user: DashboardSessionUser,
): Promise<string> => {
  const mark = (await ports.hash(user.id)).slice(0, DASHBOARD_HOME_HASH_LENGTH)
  const workspaceId = `${DASHBOARD_ID_PREFIXES.WORKSPACE}_${mark}`
  const name = displayNameOf(user.name, user.email)
  const known = await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  if (!known) {
    await store.put(
      DASHBOARD_COLLECTIONS.WORKSPACES,
      openedWorkspace(ports, user, {
        id: workspaceId,
        name: dashboardHomeName(name),
        slug: slugOf(name) || mark,
        image: null,
        named: false,
      }),
    )
  }
  await store.put(
    DASHBOARD_COLLECTIONS.MEMBERS,
    ownerOf(ports, user, workspaceId, `${DASHBOARD_ID_PREFIXES.MEMBER}_${mark}`),
  )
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

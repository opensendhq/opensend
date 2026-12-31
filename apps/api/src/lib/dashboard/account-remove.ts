import { DASHBOARD_ACCOUNT_EMAIL_MAX, DASHBOARD_ACCOUNT_PERSONAL } from '#api/constants/dashboard-account'
import {
  DASHBOARD_KEY_PERSON_FIELD,
  DASHBOARD_MEMBER_USER_FIELD,
  DASHBOARD_ROLE_SCOPES,
} from '#api/constants/dashboard'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_MEMBER_STATUSES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { DASHBOARD_ACCOUNT_DELETED_LETTER } from '#api/constants/dashboard-system-mail'
import { DASHBOARD_LOOKUP_LANES } from '#api/constants/dashboard-trips'
import { API_PATHS } from '#api/constants/api-paths'
import { accountMailed, accountTwoFactorCode, secondStepPassed } from '#api/lib/dashboard/account-email'
import { closedCountsForgotten } from '#api/lib/dashboard/closed-counts'
import { forbidden, refused } from '#api/lib/dashboard/errors'
import { inLanes } from '#api/lib/dashboard/lanes'
import { membershipsOf } from '#api/lib/dashboard/membership'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { everyRow, removedOf } from '#api/lib/dashboard/page'
import { droppedPicture, pictureKeyOf } from '#api/lib/dashboard/pictures'
import { removedView } from '#api/lib/dashboard/schemas'
import { serverRowOf } from '#api/lib/dashboard/server'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import { forgetSystemMail } from '#api/lib/dashboard/system-mail-log'
import { threadsReleased } from '#api/lib/dashboard/thread-release'
import {
  customerForgotten,
  wipeWorkspace,
  workspacePaid,
} from '#api/lib/dashboard/workspace-close'
import { orderOf } from '#api/lib/dashboard/workspace-orders'
import type {
  DashboardContext,
  DashboardPorts,
  DashboardStore,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import { z } from 'zod'

export const accountRemoveInput = z.object({
  confirm: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_ACCOUNT_EMAIL_MAX)
    .describe('The address the account signs in with, exactly as it is written.'),
  twoFactorCode: accountTwoFactorCode,
})

const asOwnerOf = (context: DashboardContext, workspaceId: string): DashboardContext => ({
  ...context,
  actor: {
    ...context.actor,
    workspaceId,
    role: DASHBOARD_MEMBER_ROLES.OWNER,
    scopes: DASHBOARD_ROLE_SCOPES[DASHBOARD_MEMBER_ROLES.OWNER],
  },
})

const ownedAlone = async (
  context: DashboardContext,
  userId: string,
): Promise<DashboardWorkspaceRow[]> => {
  const owned = (await membershipsOf(context.store, userId)).filter(
    (member) => member.role === DASHBOARD_MEMBER_ROLES.OWNER,
  )
  const closing: DashboardWorkspaceRow[] = []
  for (const member of owned) {
    const scoped = asOwnerOf(context, member.workspaceId)
    const workspace = await context.store.get(
      DASHBOARD_COLLECTIONS.WORKSPACES,
      member.workspaceId,
      member.workspaceId,
    )
    if (!workspace) continue
    const others = (await everyRow(scoped, DASHBOARD_COLLECTIONS.MEMBERS)).filter(
      (row) => row.status === DASHBOARD_MEMBER_STATUSES.ACTIVE && row.userId !== userId,
    )
    if (others.length > 0) throw refused(DASHBOARD_REFUSALS.ACCOUNT_SHARED)
    if (workspacePaid(context, workspace)) throw refused(DASHBOARD_REFUSALS.ACCOUNT_PAID)
    closing.push(workspace)
  }
  return closing
}

const placesLeft = async (
  store: DashboardStore,
  ports: DashboardPorts,
  userId: string,
): Promise<void> => {
  const places = await store.findMany(
    DASHBOARD_COLLECTIONS.MEMBERS,
    DASHBOARD_MEMBER_USER_FIELD,
    userId,
  )
  await inLanes(places, DASHBOARD_LOOKUP_LANES, async ({ workspaceId, id }) => {
    await store.remove(DASHBOARD_COLLECTIONS.MEMBERS, workspaceId, id)
    await threadsReleased(store, ports, workspaceId, [id])
  })
}

export const removeAccount = async (
  context: DashboardContext,
  input: z.output<typeof accountRemoveInput>,
) => {
  const { actor, store, ports, people } = context
  if (actor.kind !== DASHBOARD_ACTOR_KINDS.SESSION || !actor.userId || !people) throw forbidden()
  const userId = actor.userId
  if (input.confirm.toLowerCase() !== actor.email.trim().toLowerCase()) {
    throw refused(DASHBOARD_REFUSALS.ACCOUNT_CONFIRM)
  }
  await secondStepPassed(context, input.twoFactorCode)
  if (ports.selfHosted && (await serverRowOf(store, ports)).ownerUserId === userId) {
    throw refused(DASHBOARD_REFUSALS.ACCOUNT_SERVER)
  }
  const [closing, order] = await Promise.all([ownedAlone(context, userId), orderOf(store, userId)])
  for (const closed of [...closing, ...(order ? [order] : [])]) {
    if (!(await customerForgotten(context, closed))) {
      throw refused(DASHBOARD_REFUSALS.ACCOUNT_PAID)
    }
  }
  for (const workspace of closing) await wipeWorkspace(asOwnerOf(context, workspace.id), workspace)
  await Promise.all([
    placesLeft(store, ports, userId),
    ...DASHBOARD_ACCOUNT_PERSONAL.map((collection) =>
      store.removeMatching(collection, DASHBOARD_MEMBER_USER_FIELD, userId),
    ),
    store.removeMatching(DASHBOARD_COLLECTIONS.API_KEYS, DASHBOARD_KEY_PERSON_FIELD, userId),
    closedCountsForgotten(store, ports, userId),
    forgetSystemMail(store, actor.email),
    droppedPicture(ports, pictureKeyOf(ports, actor.image), null),
  ])
  await people.removePerson(userId)
  const letter = await systemLetterBody(DASHBOARD_ACCOUNT_DELETED_LETTER, systemBrandOf(ports), {})
  await accountMailed(context, { to: actor.email, ...letter })
  return removedOf(DASHBOARD_OBJECTS.ACCOUNT, userId)
}

export const accountRemove = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.ACCOUNT,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete account',
  description:
    'Deletes the signed-in person: their sign-in, their sessions, their visits and chats, their place in every workspace, the keys of the programs they signed in, and every workspace they own that nobody else works in. Only that person can, signed in, by sending the address they sign in with, and with a two-factor code while two-factor authentication is on. It is refused while they own a workspace other people work in or one on a paid plan, and on a server a team hosts itself while they own the server. It cannot be undone.',
  ask: 'Delete my account.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.ACCOUNT_READ,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_ACCOUNT },
  input: accountRemoveInput,
  output: removedView,
  sample: { confirm: 'ada@example.com', twoFactorCode: '123456' },
  run: removeAccount,
})

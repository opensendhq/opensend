import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_ASSIGNABLE_ROLES,
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_MEMBER_STATUSES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import type {
  DashboardIdInput,
  DashboardMemberInviteInput,
  DashboardMemberListInput,
  DashboardMemberView,
} from '#api/types/types/dashboard-views'
import {
  DASHBOARD_INVITATION_LETTER,
  DASHBOARD_INVITATION_SLOTS,
} from '#api/constants/dashboard-system-mail'
import {
  DASHBOARD_INVITATION_ADDRESS_BUSY,
  DASHBOARD_INVITATION_ADDRESS_THROTTLE,
  DASHBOARD_INVITATION_MAIL_WINDOW_MS,
  DASHBOARD_INVITATION_MAILS_PER_ADDRESS,
  DASHBOARD_INVITATION_MAILS_PER_WORKSPACE,
  DASHBOARD_INVITATION_WORKSPACE_BUSY,
  DASHBOARD_INVITATION_WORKSPACE_THROTTLE,
} from '#api/constants/dashboard-auth'
import { programKeysRemoved } from '#api/lib/dashboard/api-keys'
import { countedWithin } from '#api/lib/dashboard/auth-throttle'
import { DASHBOARD_MEMBER_NOTICES_ON } from '#api/constants/dashboard-notices'
import { limitCrossed } from '#api/lib/dashboard/limit-notices'
import { displayNameOf, invitationOpen, roleMakesKeys } from '#api/lib/dashboard/membership'
import { withdrawalNoticed } from '#api/lib/dashboard/notices'
import { systemBrandOf, systemLetterBody } from '#api/lib/dashboard/system-mail'
import { threadsReleased } from '#api/lib/dashboard/thread-release'
import { byId, listOf, memberView, pageInput, removedView } from '#api/lib/dashboard/schemas'
import type {
  DashboardContext,
  DashboardMemberRow,
  DashboardStore,
  DashboardTransportResult,
} from '#api/types/interfaces/dashboard'
import type { DashboardMemberRole } from '#api/types/types/dashboard-sets'
import { isoOf, isoOrNull, pageOf, removedOf } from '#api/lib/dashboard/page'
import { serverOwns, serverRowOf } from '#api/lib/dashboard/server'
import { invitationUrlOf } from '#api/lib/dashboard/invitation'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import {
  DASHBOARD_LIMIT_IDS,
  DASHBOARD_MEMBER_EMAIL_FIELD,
  DASHBOARD_MEMBER_NAME_LONG,
  DASHBOARD_MEMBER_USER_FIELD,
  DASHBOARD_NAME_MAX,
} from '#api/constants/dashboard'
import { emailAddress } from '#api/lib/dashboard/email-input'
import { refuseWhenFull } from '#api/lib/dashboard/workspace'
import { type DashboardError, notFound, rateLimited, refused } from '#api/lib/dashboard/errors'
import { sendRefusalOf } from '#api/lib/dashboard/send-refusal'
import { PRODUCT_NAME } from '#api/constants/product-config'
import { API_PATHS } from '#api/constants/api-paths'
import { APP_PATHS } from '#api/constants/app-paths'
import { z } from 'zod'

const memberViewOf = (
  row: DashboardMemberRow,
  invitationUrl: string | null,
): DashboardMemberView => ({
  object: DASHBOARD_OBJECTS.MEMBER,
  id: row.id,
  name: row.name,
  email: row.email,
  role: row.role,
  status: row.status,
  invitedBy: row.invitedBy,
  invitedAt: isoOrNull(row.invitedAt),
  lastActiveAt: isoOrNull(row.lastActiveAt),
  invitationUrl,
  createdAt: isoOf(row.createdAt),
})

const handsOutLinks = async (context: DashboardContext): Promise<boolean> =>
  context.ports.passwords &&
  serverOwns(context, await serverRowOf(context.store, context.ports))

const memberViewFor = async (
  context: DashboardContext,
  row: DashboardMemberRow,
  linked: boolean,
): Promise<DashboardMemberView> =>
  memberViewOf(row, linked ? await invitationUrlOf(context.ports, row) : null)

const mailsInvitations = (context: DashboardContext): boolean =>
  Boolean(context.ports.mail && context.ports.appUrl)

const admitInvitationMail = async (context: DashboardContext, email: string): Promise<void> => {
  if (!mailsInvitations(context)) return
  const toAddress = await countedWithin(
    context.store,
    context.ports,
    DASHBOARD_INVITATION_ADDRESS_THROTTLE,
    email,
    DASHBOARD_INVITATION_MAIL_WINDOW_MS,
  )
  if (toAddress > DASHBOARD_INVITATION_MAILS_PER_ADDRESS) {
    throw rateLimited(DASHBOARD_INVITATION_ADDRESS_BUSY)
  }
  const fromWorkspace = await countedWithin(
    context.store,
    context.ports,
    DASHBOARD_INVITATION_WORKSPACE_THROTTLE,
    context.actor.workspaceId,
    DASHBOARD_INVITATION_MAIL_WINDOW_MS,
  )
  if (fromWorkspace > DASHBOARD_INVITATION_MAILS_PER_WORKSPACE) {
    throw rateLimited(DASHBOARD_INVITATION_WORKSPACE_BUSY)
  }
}

const mailInvitation = async (
  context: DashboardContext,
  email: string,
): Promise<DashboardTransportResult | null> => {
  if (!context.ports.mail || !context.ports.appUrl) return null
  const workspace = await context.store.recent(
    DASHBOARD_COLLECTIONS.WORKSPACES,
    context.actor.workspaceId,
    context.actor.workspaceId,
  )
  const name = workspace?.name ?? PRODUCT_NAME
  return context.ports.mail({
    to: email,
    aboutWorkspaceId: context.actor.workspaceId,
    ...(await systemLetterBody(DASHBOARD_INVITATION_LETTER, systemBrandOf(context.ports), {
      [DASHBOARD_INVITATION_SLOTS.WORKSPACE]: name,
      [DASHBOARD_INVITATION_SLOTS.INVITER]: context.actor.name,
      [DASHBOARD_INVITATION_SLOTS.LINK]: `${context.ports.appUrl}${APP_PATHS.DASHBOARD_INVITATION}`,
    })),
  })
}

const invitationRefusalOf = async (
  context: DashboardContext,
  mailed: DashboardTransportResult | null,
): Promise<DashboardError | null> => {
  if (!mailed || mailed.accepted || mailed.doubtful) return null
  return (await handsOutLinks(context)) ? null : sendRefusalOf(mailed)
}

export const listMembers = async (context: DashboardContext, input: DashboardMemberListInput) => {
  const page = await pageOf(
    context,
    DASHBOARD_COLLECTIONS.MEMBERS,
    { ...input, oldestFirst: true },
    { role: input.role, status: input.status },
    (row) => row,
  )
  const linked = await handsOutLinks(context)
  return {
    ...page,
    data: await Promise.all(page.data.map((row) => memberViewFor(context, row, linked))),
  }
}

const refuseShortAccess = ({ actor }: DashboardContext): void => {
  if (actor.expiresAt) throw refused(DASHBOARD_REFUSALS.ACCESS_TOO_SHORT)
}

const madeByProgram = (
  { actor }: DashboardContext,
  role: DashboardMemberRole,
  before?: DashboardMemberRow,
): boolean => {
  if (role !== DASHBOARD_MEMBER_ROLES.ADMIN) return false
  if (actor.kind !== DASHBOARD_ACTOR_KINDS.KEY && !actor.byProgram) return false
  return before?.role === role ? before.byProgram === true : true
}

export const inviteMember = async (
  context: DashboardContext,
  input: DashboardMemberInviteInput,
) => {
  refuseShortAccess(context)
  const email = input.email.trim().toLowerCase()
  const taken = await context.store.rows(DASHBOARD_COLLECTIONS.MEMBERS, {
    workspaceId: context.actor.workspaceId,
    filters: { email },
    limit: 1,
    offset: 0,
  })
  if (taken.length > 0) throw refused(DASHBOARD_REFUSALS.MEMBER_TAKEN)
  const seated = await context.store.list(DASHBOARD_COLLECTIONS.MEMBERS, {
    workspaceId: context.actor.workspaceId,
    limit: 1,
    offset: 0,
  })
  await refuseWhenFull(
    context,
    DASHBOARD_LIMIT_IDS.MEMBERS,
    seated.total,
    DASHBOARD_REFUSALS.MEMBER_LIMIT,
  )
  await admitInvitationMail(context, email)
  const now = context.ports.now()
  const invited = await context.store.put(DASHBOARD_COLLECTIONS.MEMBERS, {
    id: context.ports.id(DASHBOARD_ID_PREFIXES.MEMBER),
    workspaceId: context.actor.workspaceId,
    createdAt: now,
    updatedAt: now,
    userId: null,
    name: input.name ?? email,
    email,
    role: input.role,
    status: DASHBOARD_MEMBER_STATUSES.INVITED,
    invitedBy: context.actor.name,
    invitedAt: now,
    lastActiveAt: null,
    twoFactor: false,
    notices: DASHBOARD_MEMBER_NOTICES_ON,
    byProgram: madeByProgram(context, input.role),
  })
  const refusal = await invitationRefusalOf(context, await mailInvitation(context, email))
  if (refusal) {
    await context.store.remove(DASHBOARD_COLLECTIONS.MEMBERS, invited.workspaceId, invited.id)
    throw refusal
  }
  await limitCrossed(context.store, context.ports, {
    workspaceId: context.actor.workspaceId,
    limitId: DASHBOARD_LIMIT_IDS.MEMBERS,
    before: seated.total,
    after: seated.total + 1,
  })
  return memberViewFor(context, invited, await handsOutLinks(context))
}

export const memberUpdateInput = byId.extend({
  role: z
    .nativeEnum({ ...DASHBOARD_ASSIGNABLE_ROLES })
    .optional()
    .describe('A new role: `admin`, `member` or `viewer`.'),
  resend: z
    .boolean()
    .optional()
    .describe('Send the invitation again, which gives the person 7 days from now to join. Only for someone who has not joined yet.'),
})

export const updateMember = async (
  context: DashboardContext,
  input: z.output<typeof memberUpdateInput>,
) => {
  refuseShortAccess(context)
  const row = await context.store.get(
    DASHBOARD_COLLECTIONS.MEMBERS,
    context.actor.workspaceId,
    input.id,
  )
  if (!row) throw notFound(DASHBOARD_OBJECTS.MEMBER, input.id)
  if (input.role && row.role === DASHBOARD_MEMBER_ROLES.OWNER) {
    throw refused(DASHBOARD_REFUSALS.OWNER_ROLE)
  }
  const again = input.resend === true && row.status === DASHBOARD_MEMBER_STATUSES.INVITED
  if (again) {
    await admitInvitationMail(context, row.email)
    const refusal = await invitationRefusalOf(context, await mailInvitation(context, row.email))
    if (refusal) throw refusal
  }
  const now = context.ports.now()
  const saved = await context.store.amend(DASHBOARD_COLLECTIONS.MEMBERS, row.workspaceId, row.id, {
    at: now,
    set: {
      ...(input.role
        ? { role: input.role, byProgram: madeByProgram(context, input.role, row) }
        : {}),
      ...(again ? { invitedAt: now } : {}),
    },
  })
  if (!saved) throw notFound(DASHBOARD_OBJECTS.MEMBER, input.id)
  if (saved.userId && !roleMakesKeys(saved.role)) {
    await programKeysRemoved(context.store, saved.workspaceId, saved.userId)
  }
  return memberViewFor(context, saved, await handsOutLinks(context))
}

const otherSeatsRemoved = async (
  store: DashboardStore,
  { workspaceId, email }: DashboardMemberRow,
  userId: string,
): Promise<string[]> => {
  const seatsWith = (filters: Record<string, string>) =>
    store.rows(DASHBOARD_COLLECTIONS.MEMBERS, {
      workspaceId,
      filters,
      limit: Number.MAX_SAFE_INTEGER,
      offset: 0,
    })
  const seats = await Promise.all([
    seatsWith({ [DASHBOARD_MEMBER_EMAIL_FIELD]: email }),
    seatsWith({ [DASHBOARD_MEMBER_USER_FIELD]: userId }),
  ])
  const others = seats
    .flat()
    .filter((other) => other.role !== DASHBOARD_MEMBER_ROLES.OWNER)
    .map((other) => other.id)
  await store.removeMany(DASHBOARD_COLLECTIONS.MEMBERS, workspaceId, others)
  return others
}

export const removeMember = async (context: DashboardContext, input: DashboardIdInput) => {
  const row = await context.store.get(
    DASHBOARD_COLLECTIONS.MEMBERS,
    context.actor.workspaceId,
    input.id,
  )
  if (!row) throw notFound(DASHBOARD_OBJECTS.MEMBER, input.id)
  if (row.role === DASHBOARD_MEMBER_ROLES.OWNER) throw refused(DASHBOARD_REFUSALS.OWNER_STAYS)
  const withdrawn = invitationOpen(row, context.ports.now())
  const removed = await context.store.remove(DASHBOARD_COLLECTIONS.MEMBERS, row.workspaceId, row.id)
  if (row.userId) {
    const { store, ports } = context
    const others = await otherSeatsRemoved(store, row, row.userId)
    await programKeysRemoved(store, row.workspaceId, row.userId)
    await threadsReleased(store, ports, row.workspaceId, [row.id, ...others])
  }
  if (removed && withdrawn) {
    const { actor } = context
    const by =
      actor.kind === DASHBOARD_ACTOR_KINDS.SESSION ? displayNameOf(actor.name, actor.email) : null
    await withdrawalNoticed(context.store, context.ports, row, by)
  }
  return removedOf(DASHBOARD_OBJECTS.MEMBER, row.id)
}

export const memberListInput = pageInput.extend({
  role: z
    .nativeEnum({ ...DASHBOARD_MEMBER_ROLES })
    .optional()
    .describe('Only members with this role.'),
  status: z
    .nativeEnum({ ...DASHBOARD_MEMBER_STATUSES })
    .optional()
    .describe('Only members in this state: `active` or `invited`.'),
})

export const memberInviteInput = z.object({
  email: emailAddress.describe('The address to invite.'),
  name: z
    .string()
    .trim()
    .min(1)
    .refine((name) => name.length <= DASHBOARD_NAME_MAX, DASHBOARD_MEMBER_NAME_LONG)
    .optional()
    .describe('The name of the person, shown until they sign in.'),
  role: z
    .nativeEnum({ ...DASHBOARD_ASSIGNABLE_ROLES })
    .default(DASHBOARD_ASSIGNABLE_ROLES.MEMBER)
    .describe('What they may do: `admin`, `member` or `viewer`. Without it they join as a member.'),
})

export const membersInvite = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.MEMBERS,
  call: DASHBOARD_CALLS.INVITE,
  title: 'Invite member',
  description: 'Invites a person to the workspace by email, with the role they will hold. The invitation counts toward the `members` limit of the plan at once, and the person can join with it for 7 days.',
  ask: 'Invite joan@example.com as an admin.',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { openWorld: true },
  scope: DASHBOARD_SCOPES.WORKSPACE_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_MEMBERS },
  input: memberInviteInput,
  output: memberView,
  sample: { email: 'joan@example.com', role: DASHBOARD_MEMBER_ROLES.ADMIN },
  run: inviteMember,
})

export const membersList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.MEMBERS,
  call: DASHBOARD_CALLS.LIST,
  title: 'List members',
  description: 'The people in the workspace and the invitations still waiting for an answer.',
  ask: 'Who has not accepted their invitation yet?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.WORKSPACE_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_MEMBERS },
  input: memberListInput,
  output: listOf(memberView),
  sample: { status: DASHBOARD_MEMBER_STATUSES.INVITED },
  run: listMembers,
})

export const membersUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.MEMBERS,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update member',
  description:
    'Changes the role of a person, or sends an invitation again. A new role that cannot make API keys signs out the programs the person signed in.',
  ask: 'Make mem_grace an admin.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.WORKSPACE_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_MEMBER },
  input: memberUpdateInput,
  output: memberView,
  sample: { id: 'mem_grace', role: DASHBOARD_MEMBER_ROLES.ADMIN },
  run: updateMember,
})

export const membersRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.MEMBERS,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Remove member',
  description: 'Removes a person, or withdraws an invitation, from the workspace. When an invitation that is still open is withdrawn, the invited address gets an email that says so. The owner cannot be removed. The programs the person signed in are signed out, and an API key they made by hand keeps working.',
  ask: 'Remove mem_alan from the workspace.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.WORKSPACE_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_MEMBER },
  input: byId,
  output: removedView,
  sample: { id: 'mem_alan' },
  run: removeMember,
})

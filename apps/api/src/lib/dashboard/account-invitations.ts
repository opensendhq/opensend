import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_DAY_MS, DASHBOARD_INVITATION_DAYS } from '#api/constants/dashboard'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_CALLS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { accountWorkspaceView, workspaceFaceOf } from '#api/lib/dashboard/account'
import { forbidden, refused } from '#api/lib/dashboard/errors'
import { dropInvitation, invitationsOf, joinInvitation } from '#api/lib/dashboard/membership'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { isoOrNull } from '#api/lib/dashboard/page'
import { byId } from '#api/lib/dashboard/schemas'
import type {
  DashboardContext,
  DashboardMemberRow,
  DashboardSessionUser,
} from '#api/types/interfaces/dashboard'
import type { DashboardIdInput } from '#api/types/types/dashboard-views'
import { z } from 'zod'

export const accountInvitationView = z.object({
  id: z.string().describe('The id of the invitation, which `account.join` and `account.decline` take.'),
  workspace: z.string().describe('The name of the workspace.'),
  image: z
    .string()
    .nullable()
    .describe('The address of the picture of the workspace, or `null` when it has none.'),
  role: z
    .nativeEnum({ ...DASHBOARD_MEMBER_ROLES })
    .describe('The role the person would have there.'),
  invitedBy: z
    .string()
    .describe('The name of the person or of the API key that sent the invitation.'),
  expiresAt: z
    .string()
    .nullable()
    .describe('When the invitation stops working, as an ISO 8601 time, or `null` when it does not.'),
})

export const accountInvitationsView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.ACCOUNT),
  invitations: z
    .array(accountInvitationView)
    .describe('The invitations to the address of the signed-in person that still work.'),
})

const personOf = ({ actor }: DashboardContext): DashboardSessionUser => {
  if (actor.kind !== DASHBOARD_ACTOR_KINDS.SESSION || !actor.userId) throw forbidden()
  return {
    id: actor.userId,
    name: actor.name,
    email: actor.email,
    image: actor.image,
    twoFactor: actor.twoFactor === true,
  }
}

const invitationViewOf = async (
  context: DashboardContext,
  row: DashboardMemberRow,
): Promise<z.input<typeof accountInvitationView>> => {
  const face = await workspaceFaceOf(context, row.workspaceId)
  return {
    id: row.id,
    workspace: face.name,
    image: face.image,
    role: row.role,
    invitedBy: row.invitedBy,
    expiresAt: isoOrNull(
      row.invitedAt === null ? null : row.invitedAt + DASHBOARD_INVITATION_DAYS * DASHBOARD_DAY_MS,
    ),
  }
}

const invitationFor = async (
  context: DashboardContext,
  person: DashboardSessionUser,
  id: string,
): Promise<DashboardMemberRow> => {
  const { store, ports } = context
  const found = (await invitationsOf(store, ports.now(), person)).find((row) => row.id === id)
  if (!found) throw refused(DASHBOARD_REFUSALS.INVITATION_GONE)
  return found
}

export const listInvitations = async (
  context: DashboardContext,
): Promise<z.input<typeof accountInvitationsView>> => {
  const { store, ports } = context
  const waiting = await invitationsOf(store, ports.now(), personOf(context))
  return {
    object: DASHBOARD_OBJECTS.ACCOUNT,
    invitations: await Promise.all(waiting.map((row) => invitationViewOf(context, row))),
  }
}

export const joinWorkspace = async (
  context: DashboardContext,
  input: DashboardIdInput,
): Promise<z.input<typeof accountWorkspaceView>> => {
  const { store, ports } = context
  const person = personOf(context)
  const invited = await invitationFor(context, person, input.id)
  const { member, refusal } = await joinInvitation(store, ports.now(), person, invited)
  if (!member) throw refused(refusal ?? DASHBOARD_REFUSALS.INVITATION_GONE)
  return {
    id: member.workspaceId,
    ...(await workspaceFaceOf(context, member.workspaceId)),
    role: member.role,
    current: false,
  }
}

export const declineInvitation = async (
  context: DashboardContext,
  input: DashboardIdInput,
): Promise<z.input<typeof accountInvitationsView>> => {
  const { store, ports } = context
  const person = personOf(context)
  const invited = await invitationFor(context, person, input.id)
  if (!(await dropInvitation(store, ports.now(), person, invited))) {
    throw refused(DASHBOARD_REFUSALS.INVITATION_GONE)
  }
  return listInvitations(context)
}

export const accountInspect = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.ACCOUNT,
  call: DASHBOARD_CALLS.INSPECT,
  title: 'List your invitations',
  description:
    'The workspaces the signed-in person was invited to and has not joined: who invited them, the role they would have and until when it works. Nobody joins a workspace by signing in. It answers a signed-in person only: an API key has no address to invite.',
  ask: 'Was I invited to a workspace?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.ACCOUNT_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_ACCOUNT_INVITATIONS },
  input: z.object({}),
  output: accountInvitationsView,
  sample: {},
  run: listInvitations,
})

export const accountJoin = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.ACCOUNT,
  call: DASHBOARD_CALLS.JOIN,
  title: 'Join a workspace',
  description:
    'Accepts an invitation of the signed-in person, who is a member of the workspace from then on, with the role they were invited with. The people there see their name, their address and when they were last active. It answers a signed-in person only.',
  ask: 'Join the workspace Grace invited me to.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.ACCOUNT_READ,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_ACCOUNT_INVITATION_JOIN },
  input: byId,
  output: accountWorkspaceView,
  sample: { id: 'mem_harbor' },
  run: joinWorkspace,
})

export const accountDecline = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.ACCOUNT,
  call: DASHBOARD_CALLS.DECLINE,
  title: 'Decline an invitation',
  description:
    'Turns down an invitation of the signed-in person. It leaves the team list of the workspace and frees its seat, nobody is emailed, and the workspace can invite the address again. It answers a signed-in person only, with the invitations that are left.',
  ask: 'Turn down the invitation to Harbor.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.ACCOUNT_READ,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_ACCOUNT_INVITATION },
  input: byId,
  output: accountInvitationsView,
  sample: { id: 'mem_harbor' },
  run: declineInvitation,
})

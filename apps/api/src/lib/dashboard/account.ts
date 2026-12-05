import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { acceptInvitations, membershipsOf } from '#api/lib/dashboard/membership'
import type { DashboardContext } from '#api/types/interfaces/dashboard'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'

export const accountView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.ACCOUNT),
  kind: z
    .nativeEnum({ ...DASHBOARD_ACTOR_KINDS })
    .describe(
      'How the request was signed: `session` for a signed-in person, `key` for an API key.',
    ),
  user: z
    .object({
      id: z.string().describe('The id of the person.'),
      name: z.string().describe('The name of the person.'),
      email: z.string().describe('The address of the person.'),
      image: z.string().nullable().describe('The address of their picture, or `null`.'),
    })
    .nullable()
    .describe('The signed-in person, or `null` when an API key is asking.'),
  workspaces: z
    .array(
      z.object({
        id: z.string().describe('The id of the workspace.'),
        name: z.string().describe('The name of the workspace.'),
        role: z
          .nativeEnum({ ...DASHBOARD_MEMBER_ROLES })
          .nullable()
          .describe('The role of the person there, or `null` for an API key.'),
        current: z.boolean().describe('Whether this is the workspace the request acts in.'),
      }),
    )
    .describe('The workspaces this credential can act in.'),
})

const nameOf = async (context: DashboardContext, workspaceId: string): Promise<string> => {
  const row = await context.store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  return row?.name ?? workspaceId
}

export const getAccount = async (
  context: DashboardContext,
): Promise<z.input<typeof accountView>> => {
  const { actor, store, ports } = context
  if (actor.kind !== DASHBOARD_ACTOR_KINDS.SESSION || !actor.userId) {
    return {
      object: DASHBOARD_OBJECTS.ACCOUNT,
      kind: actor.kind,
      user: null,
      workspaces: [
        {
          id: actor.workspaceId,
          name: await nameOf(context, actor.workspaceId),
          role: actor.role,
          current: true,
        },
      ],
    }
  }
  const user = { id: actor.userId, name: actor.name, email: actor.email, image: actor.image }
  await acceptInvitations(store, ports, user)
  const memberships = await membershipsOf(store, actor.userId)
  return {
    object: DASHBOARD_OBJECTS.ACCOUNT,
    kind: actor.kind,
    user,
    workspaces: await Promise.all(
      memberships.map(async (member) => ({
        id: member.workspaceId,
        name: await nameOf(context, member.workspaceId),
        role: member.role,
        current: member.workspaceId === actor.workspaceId,
      })),
    ),
  }
}

export const accountGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.ACCOUNT,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve account',
  description:
    'Who is asking and every workspace they can open. For a person it also joins any workspace they were invited to.',
  ask: 'Which workspaces can I open?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.ACCOUNT_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_ACCOUNT },
  input: z.object({}),
  output: accountView,
  sample: {},
  run: getAccount,
})

import {
  DASHBOARD_PICTURE_CONTENT_MAX,
  DASHBOARD_PICTURE_RULE,
} from '#api/constants/dashboard-images'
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
import { forbidden } from '#api/lib/dashboard/errors'
import { acceptInvitations, displayNameOf, membershipsOf } from '#api/lib/dashboard/membership'
import {
  droppedPicture,
  keptPicture,
  pictureAddressOf,
  pictureKeyOf,
} from '#api/lib/dashboard/pictures'
import { dashboardName } from '#api/lib/dashboard/schemas'
import type {
  DashboardContext,
  DashboardPersonChanges,
  DashboardWorkspaceFace,
} from '#api/types/interfaces/dashboard'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'

export const accountWorkspaceView = z.object({
  id: z.string().describe('The id of the workspace.'),
  name: z.string().describe('The name of the workspace.'),
  image: z
    .string()
    .nullable()
    .describe('The address of the picture of the workspace, or `null` when it has none.'),
  plan: z
    .string()
    .describe(
      'The id of the plan the workspace is on: `free`, `starter`, `pro` or `max`, `self_hosted` on a server a team hosts itself, or `none` while a workspace that has to be paid for waits for its plan.',
    ),
  role: z
    .nativeEnum({ ...DASHBOARD_MEMBER_ROLES })
    .nullable()
    .describe('The role of the person there, or `null` for an API key.'),
  current: z.boolean().describe('Whether this is the workspace the request acts in.'),
})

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
    .array(accountWorkspaceView)
    .describe('The workspaces this credential can act in.'),
})

const faceOf = async (
  context: DashboardContext,
  workspaceId: string,
): Promise<DashboardWorkspaceFace> => {
  const row = await context.store.get(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  return {
    name: row?.name ?? workspaceId,
    image: pictureAddressOf(context.ports, row?.image ?? null),
    plan: row?.plan.id ?? context.ports.firstPlan.id,
  }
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
          ...(await faceOf(context, actor.workspaceId)),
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
        ...(await faceOf(context, member.workspaceId)),
        role: member.role,
        current: member.workspaceId === actor.workspaceId,
      })),
    ),
  }
}

export const accountUpdateInput = z.object({
  name: dashboardName.optional().describe('A new name for the person.'),
  image: z
    .string()
    .max(DASHBOARD_PICTURE_CONTENT_MAX)
    .nullable()
    .optional()
    .describe(
      `A new picture for the person: ${DASHBOARD_PICTURE_RULE}. \`null\` removes the picture.`,
    ),
})

const renamedEverywhere = async (
  context: DashboardContext,
  userId: string,
  name: string,
): Promise<void> => {
  const at = context.ports.now()
  for (const member of await membershipsOf(context.store, userId)) {
    await context.store.adjust(DASHBOARD_COLLECTIONS.MEMBERS, member.workspaceId, member.id, {
      at,
      set: { name },
    })
  }
}

export const updateAccount = async (
  context: DashboardContext,
  input: z.output<typeof accountUpdateInput>,
) => {
  const { actor, ports, people } = context
  if (actor.kind !== DASHBOARD_ACTOR_KINDS.SESSION || !actor.userId || !people) throw forbidden()
  const held = pictureKeyOf(ports, actor.image)
  const key =
    typeof input.image === 'string' ? await keptPicture(ports, actor.userId, input.image) : null
  const changes: DashboardPersonChanges = {
    ...(input.name === undefined ? {} : { name: input.name }),
    ...(input.image === undefined ? {} : { image: pictureAddressOf(ports, key) }),
  }
  const user = await people.updateUser(actor.userId, changes)
  if (!user) throw forbidden()
  if (input.image !== undefined) await droppedPicture(ports, held, key)
  if (input.name !== undefined) {
    await renamedEverywhere(context, user.id, displayNameOf(user.name, user.email))
  }
  return getAccount({ ...context, actor: { ...actor, name: user.name, image: user.image } })
}

export const accountGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.ACCOUNT,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve account',
  description:
    'Who is asking and every workspace they can open. For a person it also joins any workspace they were invited to.',
  ask: 'Which workspaces can I open?',
  effect: DASHBOARD_EFFECTS.READ,
  asTool: { description: 'Who is asking and the workspaces they can open.' },
  scope: DASHBOARD_SCOPES.ACCOUNT_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_ACCOUNT },
  input: z.object({}),
  output: accountView,
  sample: {},
  run: getAccount,
})

export const accountUpdate = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.ACCOUNT,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update account',
  description:
    'Changes the name or the picture of the signed-in person, in every workspace they are in. It answers a signed-in person only: an API key is not a person and has neither.',
  ask: 'Change my name to Ada Lovelace.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.ACCOUNT_READ,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_ACCOUNT },
  input: accountUpdateInput,
  output: accountView,
  sample: { name: 'Ada Lovelace' },
  run: updateAccount,
})

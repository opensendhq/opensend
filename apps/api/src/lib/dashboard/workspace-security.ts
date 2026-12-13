import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_MEMBER_STATUSES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_SECURITY_OBJECTS,
  DASHBOARD_TWO_FACTOR_OWNER_FIRST,
  DASHBOARD_TWO_FACTOR_OWNER_ONLY,
  DASHBOARD_TWO_FACTOR_PEOPLE_ONLY,
} from '#api/constants/dashboard-two-factor'
import { refusedWith } from '#api/lib/dashboard/errors'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { workspaceRowOf } from '#api/lib/dashboard/workspace'
import type { DashboardContext, DashboardWorkspaceRow } from '#api/types/interfaces/dashboard'
import { z } from 'zod'

export const workspaceSecurityView = z.object({
  object: z.literal(DASHBOARD_SECURITY_OBJECTS.WORKSPACE_SECURITY),
  requireTwoFactor: z
    .boolean()
    .describe(
      'Whether the workspace lets in only people who have two-factor authentication on. API keys are not people and keep working either way.',
    ),
  viewer: z
    .object({
      owner: z
        .boolean()
        .describe('Whether the person asking owns the workspace, and so may change the rule.'),
      twoFactor: z
        .boolean()
        .describe('Whether the person asking has two-factor authentication on.'),
    })
    .describe('The person asking.'),
  members: z
    .array(
      z.object({
        id: z.string().describe('The id of the member.'),
        name: z.string().describe('The name of the person.'),
        email: z.string().describe('The address of the person.'),
        role: z
          .nativeEnum({ ...DASHBOARD_MEMBER_ROLES })
          .describe('What the member may do: `owner`, `admin`, `member` or `viewer`.'),
        twoFactor: z
          .boolean()
          .describe('Whether this person has two-factor authentication on.'),
      }),
    )
    .nullable()
    .describe(
      'Every member who has joined the workspace, with whether each has two-factor authentication on. `null` for someone who may not manage the workspace: an owner or an admin is given the list.',
    ),
})

const securityViewOf = async (
  context: DashboardContext,
  row: DashboardWorkspaceRow,
): Promise<z.input<typeof workspaceSecurityView>> => {
  const { actor } = context
  const manages = actor.scopes.includes(DASHBOARD_SCOPES.WORKSPACE_WRITE)
  const people = manages
    ? await context.store.list(DASHBOARD_COLLECTIONS.MEMBERS, {
        workspaceId: actor.workspaceId,
        filters: { status: DASHBOARD_MEMBER_STATUSES.ACTIVE },
        limit: Number.MAX_SAFE_INTEGER,
        offset: 0,
        oldestFirst: true,
      })
    : null
  return {
    object: DASHBOARD_SECURITY_OBJECTS.WORKSPACE_SECURITY,
    requireTwoFactor: row.requireTwoFactor === true,
    viewer: {
      owner: actor.role === DASHBOARD_MEMBER_ROLES.OWNER,
      twoFactor: actor.twoFactor === true,
    },
    members: people
      ? people.rows.map((member) => ({
          id: member.id,
          name: member.name,
          email: member.email,
          role: member.role,
          twoFactor: member.twoFactor === true,
        }))
      : null,
  }
}

export const inspectWorkspace = async (context: DashboardContext) => {
  if (context.actor.kind === DASHBOARD_ACTOR_KINDS.KEY) {
    throw refusedWith(DASHBOARD_TWO_FACTOR_PEOPLE_ONLY)
  }
  return securityViewOf(context, await workspaceRowOf(context))
}

export const workspaceSecurityInput = z.object({
  requireTwoFactor: z
    .boolean()
    .describe(
      '`true` to let in only people who have two-factor authentication on, `false` to let everyone in again. With `true`, a member without it can open nothing in the workspace until they turn it on.',
    ),
})

export const secureWorkspace = async (
  context: DashboardContext,
  input: z.output<typeof workspaceSecurityInput>,
) => {
  const { actor, store, ports } = context
  if (actor.kind !== DASHBOARD_ACTOR_KINDS.SESSION || actor.role !== DASHBOARD_MEMBER_ROLES.OWNER) {
    throw refusedWith(DASHBOARD_TWO_FACTOR_OWNER_ONLY)
  }
  if (input.requireTwoFactor && actor.twoFactor !== true) {
    throw refusedWith(DASHBOARD_TWO_FACTOR_OWNER_FIRST)
  }
  const row = await workspaceRowOf(context)
  await store.adjust(DASHBOARD_COLLECTIONS.WORKSPACES, row.id, row.id, {
    at: ports.now(),
    set: { requireTwoFactor: input.requireTwoFactor },
  })
  return securityViewOf(context, { ...row, requireTwoFactor: input.requireTwoFactor })
}

export const workspaceInspect = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.WORKSPACE,
  call: DASHBOARD_CALLS.INSPECT,
  title: 'Retrieve workspace security',
  description:
    'Whether the workspace requires two-factor authentication, and for an owner or an admin, who in it has it on. It answers a signed-in person only: a key is never told which people have no second step.',
  ask: 'Who in this workspace has no two-factor authentication?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.WORKSPACE_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_WORKSPACE_SECURITY },
  input: z.object({}),
  output: workspaceSecurityView,
  sample: {},
  run: inspectWorkspace,
})

export const workspaceEdit = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.WORKSPACE,
  call: DASHBOARD_CALLS.EDIT,
  title: 'Update workspace security',
  description:
    'Sets whether the workspace lets in only people who have two-factor authentication on. Only its owner can, signed in and with two-factor authentication on for their own account, so that neither a leaked key nor an assistant can switch the rule off.',
  ask: 'Require two-factor authentication from everyone in this workspace.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.WORKSPACE_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_WORKSPACE_SECURITY },
  input: workspaceSecurityInput,
  output: workspaceSecurityView,
  sample: { requireTwoFactor: true },
  run: secureWorkspace,
})

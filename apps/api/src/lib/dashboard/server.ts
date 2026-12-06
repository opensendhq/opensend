import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_GLOBAL_SCOPE,
  DASHBOARD_LIMIT_IDS,
  DASHBOARD_SERVER_LIMIT_IDS,
  DASHBOARD_SERVER_LIMIT_MAX,
  DASHBOARD_SERVER_ROW_ID,
} from '#api/constants/dashboard'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
  DASHBOARD_SIGN_UPS,
} from '#api/constants/dashboard-sets'
import { refused } from '#api/lib/dashboard/errors'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import type {
  DashboardContext,
  DashboardPorts,
  DashboardServerRow,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import { z } from 'zod'

export const serverSeed = (ports: DashboardPorts): DashboardServerRow => ({
  id: DASHBOARD_SERVER_ROW_ID,
  workspaceId: DASHBOARD_GLOBAL_SCOPE,
  createdAt: 0,
  updatedAt: 0,
  ownerUserId: null,
  signUps: ports.signUps,
  limits: ports.starterPlan.limits,
})

export const serverRowOf = async (
  store: DashboardStore,
  ports: DashboardPorts,
): Promise<DashboardServerRow> => {
  if (!ports.selfHosted) return serverSeed(ports)
  const held = await store.get(
    DASHBOARD_COLLECTIONS.SERVER,
    DASHBOARD_GLOBAL_SCOPE,
    DASHBOARD_SERVER_ROW_ID,
  )
  return held ?? serverSeed(ports)
}

export const serverKept = (
  store: DashboardStore,
  ports: DashboardPorts,
  row: DashboardServerRow,
): Promise<DashboardServerRow> => {
  const now = ports.now()
  return store.put(DASHBOARD_COLLECTIONS.SERVER, {
    ...row,
    createdAt: row.createdAt || now,
    updatedAt: now,
  })
}

export const serverOwns = (context: DashboardContext, row: DashboardServerRow): boolean =>
  context.ports.selfHosted &&
  context.actor.kind === DASHBOARD_ACTOR_KINDS.SESSION &&
  context.actor.userId !== null &&
  context.actor.userId === row.ownerUserId

const serverLimitView = z.object({
  id: z
    .string()
    .describe(
      'Which limit this is: `transactional`, `marketing`, `contacts`, `domains` or `members`.',
    ),
  limit: z
    .number()
    .int()
    .nonnegative()
    .nullable()
    .describe('How much each workspace may use, or `null` where there is no limit.'),
})

export const serverView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.SERVER),
  selfHosted: z
    .boolean()
    .describe(
      'Whether a team hosts this server itself. `false` where the product is hosted for you, and nothing here can be changed there.',
    ),
  owner: z
    .boolean()
    .describe('Whether the signed-in person asking owns the server. `false` for an API key.'),
  signUps: z
    .nativeEnum({ ...DASHBOARD_SIGN_UPS })
    .describe(
      '`open` when anybody who reaches the address may make an account, `closed` when people come in by invitation only.',
    ),
  limits: z
    .array(serverLimitView)
    .describe(
      'What each workspace on the server may use, one entry for every limit that can be set. Empty where the product is hosted for you: a workspace takes its limits from its plan there.',
    ),
})

const serverViewOf = (
  context: DashboardContext,
  row: DashboardServerRow,
): z.input<typeof serverView> => ({
  object: DASHBOARD_OBJECTS.SERVER,
  selfHosted: context.ports.selfHosted,
  owner: serverOwns(context, row),
  signUps: row.signUps,
  limits: context.ports.selfHosted
    ? DASHBOARD_SERVER_LIMIT_IDS.map((id) => ({ id, limit: row.limits[id] ?? null }))
    : [],
})

export const getServer = async (context: DashboardContext) =>
  serverViewOf(context, await serverRowOf(context.store, context.ports))

const limitAmount = z
  .number()
  .int()
  .min(0)
  .max(DASHBOARD_SERVER_LIMIT_MAX)
  .nullable()
  .optional()

export const serverUpdateInput = z.object({
  signUps: z
    .nativeEnum({ ...DASHBOARD_SIGN_UPS })
    .optional()
    .describe(
      '`open` to let anybody who reaches the address make an account, `closed` to let people in by invitation only.',
    ),
  limits: z
    .object({
      [DASHBOARD_LIMIT_IDS.TRANSACTIONAL]: limitAmount.describe(
        'Emails a workspace may send in a month through the API and its automations. `null` removes the limit.',
      ),
      [DASHBOARD_LIMIT_IDS.MARKETING]: limitAmount.describe(
        'Emails a workspace may send in a month as broadcasts. `null` removes the limit.',
      ),
      [DASHBOARD_LIMIT_IDS.CONTACTS]: limitAmount.describe(
        'Contacts a workspace may hold. `null` removes the limit.',
      ),
      [DASHBOARD_LIMIT_IDS.DOMAINS]: limitAmount.describe(
        'Domains a workspace may add. `null` removes the limit.',
      ),
      [DASHBOARD_LIMIT_IDS.MEMBERS]: limitAmount.describe(
        'People a workspace may have, invitations included. `null` removes the limit.',
      ),
    })
    .strict()
    .optional()
    .describe(
      'Limits for every workspace on the server, the ones that exist already included. Send only the ones to change.',
    ),
})

const limitsAfter = (
  held: Record<string, number>,
  asked: Record<string, number | null | undefined>,
): Record<string, number> => {
  const limits: Record<string, number> = {}
  for (const id of new Set([...Object.keys(held), ...Object.keys(asked)])) {
    const amount = asked[id] === undefined ? held[id] : asked[id]
    if (typeof amount === 'number') limits[id] = amount
  }
  return limits
}

export const updateServer = async (
  context: DashboardContext,
  input: z.output<typeof serverUpdateInput>,
) => {
  const { actor, store, ports } = context
  if (actor.kind !== DASHBOARD_ACTOR_KINDS.SESSION) {
    throw refused(DASHBOARD_REFUSALS.SERVER_OWNER_ONLY)
  }
  if (!ports.selfHosted) throw refused(DASHBOARD_REFUSALS.NOT_SELF_HOSTED)
  const held = await serverRowOf(store, ports)
  if (!serverOwns(context, held)) throw refused(DASHBOARD_REFUSALS.SERVER_OWNER_ONLY)
  return serverViewOf(
    context,
    await serverKept(store, ports, {
      ...held,
      signUps: input.signUps ?? held.signUps,
      limits: limitsAfter(held.limits, input.limits ?? {}),
    }),
  )
}

export const serverGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.SERVER,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve server settings',
  description:
    'The settings of a server a team hosts itself: whether anybody may sign up, and what each workspace on it may use.',
  ask: 'Can anybody sign up on this server?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.WORKSPACE_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_SERVER },
  input: z.object({}),
  output: serverView,
  sample: {},
  run: getServer,
})

export const serverUpdate = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.SERVER,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update server settings',
  description:
    'Opens or closes sign-ups, or changes what each workspace may use. Only the owner of the server can, signed in: a key belongs to one workspace, and these settings govern all of them.',
  ask: 'Close this server to new accounts.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.WORKSPACE_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_SERVER },
  input: serverUpdateInput,
  output: serverView,
  sample: {
    signUps: DASHBOARD_SIGN_UPS.CLOSED,
    limits: { [DASHBOARD_LIMIT_IDS.TRANSACTIONAL]: 50_000, [DASHBOARD_LIMIT_IDS.MEMBERS]: 25 },
  },
  run: updateServer,
})

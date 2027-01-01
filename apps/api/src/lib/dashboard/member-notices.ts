import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_NOTICE_OBJECTS } from '#api/constants/dashboard-notices'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { forbidden } from '#api/lib/dashboard/errors'
import { membershipsOf } from '#api/lib/dashboard/membership'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import type {
  DashboardContext,
  DashboardMemberNotices,
  DashboardMemberRow,
} from '#api/types/interfaces/dashboard'
import { z } from 'zod'

export const memberNoticesView = z.object({
  object: z.literal(DASHBOARD_NOTICE_OBJECTS.MEMBER_NOTICES),
  workspaceId: z
    .string()
    .describe('The workspace these emails come from: the one the request acts in.'),
  usage: z
    .boolean()
    .describe(
      'Whether you get the email that says the workspace is close to a limit of its plan: four fifths of the emails of one kind in a month, or of its contacts. Only the owner and the admins are sent it.',
    ),
  billing: z
    .boolean()
    .describe(
      'Whether you get the emails about the plan that ask nothing of you: it started, changed or renewed, an invoice was paid, a payment arrived after one failed, a plan paid by the year renews in seven days, or an invoice with extra emails comes in three. Only the owner and the billing email address are sent them.',
    ),
})

export const memberNoticesInput = z.object({
  usage: z
    .boolean()
    .optional()
    .describe('`false` to stop the email about a limit that is close, `true` to get it again.'),
  billing: z
    .boolean()
    .optional()
    .describe(
      '`false` to stop the emails about the plan that ask nothing of you, `true` to get them again.',
    ),
})

const ownMembershipOf = async (context: DashboardContext): Promise<DashboardMemberRow> => {
  const { actor, store } = context
  if (actor.kind !== DASHBOARD_ACTOR_KINDS.SESSION || !actor.userId) throw forbidden()
  const row = (await membershipsOf(store, actor.userId)).find(
    (member) => member.workspaceId === actor.workspaceId,
  )
  if (!row) throw forbidden()
  return row
}

const noticesOf = (row: DashboardMemberRow): DashboardMemberNotices => ({
  usage: row.notices?.usage !== false,
  billing: row.notices?.billing !== false,
})

const memberNoticesViewOf = (
  workspaceId: string,
  notices: DashboardMemberNotices,
): z.input<typeof memberNoticesView> => ({
  object: DASHBOARD_NOTICE_OBJECTS.MEMBER_NOTICES,
  workspaceId,
  usage: notices.usage,
  billing: notices.billing,
})

export const inspectMemberNotices = async (context: DashboardContext) => {
  const row = await ownMembershipOf(context)
  return memberNoticesViewOf(row.workspaceId, noticesOf(row))
}

export const editMemberNotices = async (
  context: DashboardContext,
  input: z.output<typeof memberNoticesInput>,
) => {
  const row = await ownMembershipOf(context)
  const held = noticesOf(row)
  const notices: DashboardMemberNotices = {
    usage: input.usage ?? held.usage,
    billing: input.billing ?? held.billing,
  }
  await context.store.adjust(DASHBOARD_COLLECTIONS.MEMBERS, row.workspaceId, row.id, {
    at: context.ports.now(),
    set: { notices },
  })
  return memberNoticesViewOf(row.workspaceId, notices)
}

export const membersInspect = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.MEMBERS,
  call: DASHBOARD_CALLS.INSPECT,
  title: 'Retrieve your notices',
  description:
    'Which emails about the plan and its limits the signed-in person gets from the workspace the request acts in. The emails that ask something of you, or say that money or access changes, are always sent: a payment that failed, is still open or needs your approval, money paid back, a card that expires, a move to a smaller plan that is planned, a plan that is cancelled, kept or about to end, one that ended, a new workspace that is ready, access that ended, a limit that was reached and an invitation that was withdrawn. It answers a signed-in person only: an API key is not a person and gets none of these emails.',
  ask: 'Do I get the emails about the plan of this workspace?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.ACCOUNT_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_MEMBER_NOTICES },
  input: z.object({}),
  output: memberNoticesView,
  sample: {},
  run: inspectMemberNotices,
})

export const membersEdit = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.MEMBERS,
  call: DASHBOARD_CALLS.EDIT,
  title: 'Update your notices',
  description:
    'Turns off, or on again, the emails about the plan and its limits that ask nothing of the signed-in person, for the workspace the request acts in: the email about a limit that is close (`usage`) and the emails that say how the plan goes (`billing`). Each workspace keeps its own. A field left out keeps its value. It answers a signed-in person only.',
  ask: 'Stop the emails about the plan of this workspace.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.ACCOUNT_READ,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_MEMBER_NOTICES },
  input: memberNoticesInput,
  output: memberNoticesView,
  sample: { billing: false },
  run: editMemberNotices,
})

import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import type { DashboardContext, DashboardWorkspaceRow } from '#api/types/interfaces/dashboard'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { forbidden, notFound, refused } from '#api/lib/dashboard/errors'
import { workspaceStored } from '#api/lib/dashboard/plan-usage'
import { DASHBOARD_NAME_MAX } from '#api/constants/dashboard'
import { DASHBOARD_UNPAID_PLAN } from '#api/constants/dashboard-defaults'
import { closedCountsKept } from '#api/lib/dashboard/closed-counts'
import { customerLeaving } from '#api/lib/dashboard/extra-emails'
import { everyRow, removedOf } from '#api/lib/dashboard/page'
import { removeDomain } from '#api/lib/dashboard/domains'
import { removeImagesOf } from '#api/lib/dashboard/image-rows'
import { removeInboundFilesOf } from '#api/lib/dashboard/inbound-files'
import { removeHeldFilesOf } from '#api/lib/dashboard/email-holds'
import { inboxAddressDropped } from '#api/lib/dashboard/inbox-addresses'
import { removeBodiesOf } from '#api/lib/dashboard/mail-body'
import { removeInboxFilesOf } from '#api/lib/dashboard/inbox-files'
import { droppedPicture } from '#api/lib/dashboard/pictures'
import { removedView } from '#api/lib/dashboard/schemas'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'

export const workspaceCloseInput = z.object({
  confirm: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_NAME_MAX)
    .describe('The name of the workspace, exactly as it is written.'),
})

export const workspacePaid = (
  context: DashboardContext,
  { plan }: DashboardWorkspaceRow,
): boolean =>
  Boolean(plan.held) ||
  (plan.id !== context.ports.firstPlan.id && plan.id !== DASHBOARD_UNPAID_PLAN.id)

export const customerForgotten = async (
  { store, ports }: DashboardContext,
  { id, customerId }: Pick<DashboardWorkspaceRow, 'id' | 'customerId'>,
  again: boolean = false,
): Promise<boolean> =>
  !customerId ||
  !ports.billing ||
  ports.billing.forget(
    again
      ? { customerId, reports: [], lately: false, again }
      : await customerLeaving(store, ports, id, customerId),
  )

const forwardingEnded = async (context: DashboardContext): Promise<void> => {
  if (!context.ports.addresses) return
  for (const { receivingAddress } of await everyRow(context, DASHBOARD_COLLECTIONS.INBOXES)) {
    await inboxAddressDropped(context.ports, receivingAddress)
  }
}

export const wipeWorkspace = async (
  context: DashboardContext,
  workspace: DashboardWorkspaceRow,
  counted?: () => Promise<void>,
): Promise<void> => {
  for (const domain of await everyRow(context, DASHBOARD_COLLECTIONS.DOMAINS)) {
    await removeDomain(context, { id: domain.id })
  }
  await forwardingEnded(context)
  await context.ports.release?.(workspace.id)
  await Promise.all([
    removeImagesOf(context.store, context.ports, workspace.id),
    removeInboundFilesOf(context.ports, workspace.id),
    removeBodiesOf(context.ports, workspace.id),
    removeHeldFilesOf(context.ports, workspace.id),
    removeInboxFilesOf(context.ports, workspace.id),
    droppedPicture(context.ports, workspace.image ?? null, null),
  ])
  await counted?.()
  const { id } = workspace
  const last = (await context.store.get(DASHBOARD_COLLECTIONS.WORKSPACES, id, id)) ?? workspace
  const again = last.customerId === workspace.customerId
  const isSettled = await customerForgotten(context, last, again).catch(() => true)
  if (!isSettled) throw refused(DASHBOARD_REFUSALS.WORKSPACE_PAID)
  await context.store.removeWorkspace(id)
  await customerForgotten(context, last, true).catch(() => false)
  await Promise.all([
    removeInboundFilesOf(context.ports, workspace.id).catch(() => 0),
    removeBodiesOf(context.ports, workspace.id).catch(() => 0),
  ])
}

export const closeWorkspace = async (
  context: DashboardContext,
  input: z.output<typeof workspaceCloseInput>,
) => {
  const { actor, store, ports } = context
  const { userId } = actor
  const owns =
    actor.kind === DASHBOARD_ACTOR_KINDS.SESSION && actor.role === DASHBOARD_MEMBER_ROLES.OWNER
  if (!owns || !userId) throw forbidden()
  const workspace = await workspaceStored(store, ports.now(), actor.workspaceId)
  if (!workspace) throw notFound(DASHBOARD_OBJECTS.WORKSPACE, actor.workspaceId)
  if (input.confirm !== workspace.name.trim()) throw refused(DASHBOARD_REFUSALS.WORKSPACE_NAME)
  const ended =
    !workspacePaid(context, workspace) && (await customerForgotten(context, workspace))
  if (!ended) throw refused(DASHBOARD_REFUSALS.WORKSPACE_PAID)
  await wipeWorkspace(context, workspace, () =>
    closedCountsKept(store, ports, userId, workspace.id),
  )
  return removedOf(DASHBOARD_OBJECTS.WORKSPACE, workspace.id)
}

export const workspaceClose = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.WORKSPACE,
  call: DASHBOARD_CALLS.CLOSE,
  title: 'Close workspace',
  description:
    'Removes the workspace with every domain, key, email, contact and member in it. Only its owner can, signed in, by sending its name. It is refused while the workspace is on a paid plan. It cannot be undone.',
  ask: 'Close this workspace.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.WORKSPACE_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_WORKSPACE },
  input: workspaceCloseInput,
  output: removedView,
  sample: { confirm: 'Acme Mail' },
  run: closeWorkspace,
})

import { API_PATHS } from '#api/constants/api-paths'
import { APP_PATHS } from '#api/constants/app-paths'
import {
  DASHBOARD_WORKSPACE_PAID_PARAM,
  DASHBOARD_WORKSPACE_PARAM,
} from '#api/constants/dashboard'
import { DASHBOARD_FREE_PLAN } from '#api/constants/dashboard-defaults'
import {
  DASHBOARD_PICTURE_CONTENT_MAX,
  DASHBOARD_PICTURE_RULE,
} from '#api/constants/dashboard-images'
import {
  DASHBOARD_ACTOR_KINDS,
  DASHBOARD_BILLING_INTERVALS,
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_MEMBER_ROLES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { accountWorkspaceView } from '#api/lib/dashboard/account'
import { billingInterval, planId } from '#api/lib/dashboard/billing'
import { checkoutLookOf } from '#api/lib/dashboard/checkout-look'
import { closedCountsOf } from '#api/lib/dashboard/closed-counts'
import { forbidden, refused } from '#api/lib/dashboard/errors'
import { imageHostOf } from '#api/lib/dashboard/image-rows'
import {
  membershipsOf,
  openedWorkspace,
  ownerOf,
  slugOf,
} from '#api/lib/dashboard/membership'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import {
  droppedPicture,
  keptPictureFile,
  pictureAddressOf,
  pictureOf,
} from '#api/lib/dashboard/pictures'
import { workspacePictureCounted } from '#api/lib/dashboard/workspace-picture'
import { dashboardName } from '#api/lib/dashboard/schemas'
import { orderOf } from '#api/lib/dashboard/workspace-orders'
import type { DashboardContext, DashboardSessionUser } from '#api/types/interfaces/dashboard'
import { z } from 'zod'

export const workspaceCreateInput = z.object({
  name: dashboardName.describe('The name of the new workspace.'),
  image: z
    .string()
    .max(DASHBOARD_PICTURE_CONTENT_MAX)
    .optional()
    .describe(`A picture for the new workspace: ${DASHBOARD_PICTURE_RULE}. Leave it out for none.`),
  planId: planId
    .optional()
    .describe(
      'The plan to buy for the new workspace: `starter`, `pro` or `max`. Needed once you have your free workspace, since one person has one. While you have none, or on a server a team hosts itself, the workspace is made at once and this is ignored.',
    ),
  interval: billingInterval
    .default(DASHBOARD_BILLING_INTERVALS.MONTH)
    .describe('Pay by the `month` or by the `year`. By the month when left out.'),
})

export const workspaceCreatedView = z.object({
  id: z
    .string()
    .describe('The id the workspace has, or will have once it is paid for.'),
  workspace: accountWorkspaceView
    .nullable()
    .describe(
      'The new workspace, as `account.get` lists it, or `null` while it waits for its payment and does not exist yet.',
    ),
  checkout: z
    .string()
    .nullable()
    .describe(
      'The address of the checkout page where the new workspace is paid for, or `null` when it was made on the free plan. The workspace is made when the payment arrives, and not before.',
    ),
})

const freeOwned = async (context: DashboardContext, userId: string): Promise<number> => {
  const owned = (await membershipsOf(context.store, userId)).filter(
    (member) => member.role === DASHBOARD_MEMBER_ROLES.OWNER,
  )
  const rows = await Promise.all(
    owned.map((member) =>
      context.store.get(DASHBOARD_COLLECTIONS.WORKSPACES, member.workspaceId, member.workspaceId),
    ),
  )
  return rows.filter((row) => row?.plan.id === DASHBOARD_FREE_PLAN.id).length
}

const sellsPlans = ({ ports }: DashboardContext): boolean =>
  ports.firstPlan.id === DASHBOARD_FREE_PLAN.id

const madeFree = async (
  context: DashboardContext,
  user: DashboardSessionUser,
  input: z.output<typeof workspaceCreateInput>,
): Promise<z.input<typeof workspaceCreatedView>> => {
  const { store, ports } = context
  const id = ports.id(DASHBOARD_ID_PREFIXES.WORKSPACE)
  const kept = input.image === undefined ? null : await keptPictureFile(ports, id, input.image)
  const image = kept?.key ?? null
  await store.put(
    DASHBOARD_COLLECTIONS.WORKSPACES,
    openedWorkspace(ports, user, {
      id,
      name: input.name,
      slug: slugOf(input.name) || id,
      image,
      named: true,
      usage: await closedCountsOf(store, ports, user.id),
    }),
  )
  await store.put(
    DASHBOARD_COLLECTIONS.MEMBERS,
    ownerOf(ports, user, id, ports.id(DASHBOARD_ID_PREFIXES.MEMBER)),
  )
  if (sellsPlans(context) && (await freeOwned(context, user.id)) > 1) {
    await store.removeWorkspace(id)
    await droppedPicture(ports, image, null)
    throw refused(DASHBOARD_REFUSALS.WORKSPACE_LIMIT)
  }
  if (kept) await workspacePictureCounted(store, ports.now(), id, kept)
  return {
    id,
    workspace: {
      id,
      name: input.name,
      image: pictureAddressOf(ports, image),
      plan: ports.firstPlan.id,
      role: DASHBOARD_MEMBER_ROLES.OWNER,
      current: false,
    },
    checkout: null,
  }
}

export const createWorkspace = async (
  context: DashboardContext,
  input: z.output<typeof workspaceCreateInput>,
): Promise<z.input<typeof workspaceCreatedView>> => {
  const { actor, store, ports } = context
  if (actor.kind !== DASHBOARD_ACTOR_KINDS.SESSION || !actor.userId) throw forbidden()
  if (input.image !== undefined) pictureOf(input.image)
  const user: DashboardSessionUser = {
    id: actor.userId,
    name: actor.name,
    email: actor.email,
    image: actor.image,
    twoFactor: actor.twoFactor === true,
  }
  if (!sellsPlans(context) || (await freeOwned(context, actor.userId)) === 0) {
    return madeFree(context, user, input)
  }
  if (!input.planId) throw refused(DASHBOARD_REFUSALS.WORKSPACE_LIMIT)
  const billing = ports.billing
  if (!billing) throw refused(DASHBOARD_REFUSALS.BILLING_OFF)
  if (!billing.sold(input.planId)) throw refused(DASHBOARD_REFUSALS.PLAN_UNSOLD)
  if (input.image !== undefined && !imageHostOf(ports)) throw refused(DASHBOARD_REFUSALS.IMAGES_OFF)
  const waiting = await orderOf(store, actor.userId)
  const opened = waiting
    ? await store.get(DASHBOARD_COLLECTIONS.WORKSPACES, waiting.id, waiting.id)
    : null
  if (waiting && opened) {
    await store.remove(DASHBOARD_COLLECTIONS.WORKSPACE_ORDERS, waiting.workspaceId, waiting.id)
  }
  const held = waiting && !opened ? waiting : null
  const id = held?.id ?? ports.id(DASHBOARD_ID_PREFIXES.WORKSPACE)
  const memberId = held?.memberId ?? ports.id(DASHBOARD_ID_PREFIXES.MEMBER)
  const now = ports.now()
  const customerId = await billing.customer({
    workspaceId: id,
    email: actor.email,
    name: input.name,
    known: held?.customerId,
  })
  await store.put(DASHBOARD_COLLECTIONS.WORKSPACE_ORDERS, {
    id,
    workspaceId: id,
    createdAt: now,
    updatedAt: now,
    userId: user.id,
    userName: user.name,
    email: user.email,
    twoFactor: user.twoFactor === true,
    memberId,
    name: input.name,
    image: input.image ?? null,
    planId: input.planId,
    interval: input.interval,
    customerId,
  })
  const home = `${ports.appUrl ?? ''}${APP_PATHS.DASHBOARD}`
  const returnUrl = `${home}?${DASHBOARD_WORKSPACE_PARAM}=${id}&${DASHBOARD_WORKSPACE_PAID_PARAM}=1`
  const checkout = await billing.checkout({
    workspaceId: id,
    customerId,
    planId: input.planId,
    interval: input.interval,
    returnUrl,
    backUrl: home,
    look: checkoutLookOf(ports, context.request),
    order: { userId: user.id, memberId, name: input.name },
  })
  return { id, workspace: null, checkout: checkout ?? returnUrl }
}

export const workspaceCreate = defineDashboardMethod({
  person: true,
  namespace: DASHBOARD_NAMESPACES.WORKSPACE,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Create workspace',
  description:
    'Makes another workspace, owned by the signed-in person. One person has one free workspace: with none, the new one is made on the free plan at once. With one already, another has to be paid for before it exists: send `planId`, and the answer is the address of a checkout page. The workspace is made, with the id in the answer, when the payment arrives. On a server a team hosts itself nothing is paid for, and every new workspace is made at once. It answers a signed-in person only: an API key belongs to one workspace and can own none. To act in the new workspace, send its id in the `x-workspace` header.',
  ask: 'Make a workspace called Acme Mail.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.ACCOUNT_READ,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_WORKSPACE },
  input: workspaceCreateInput,
  output: workspaceCreatedView,
  sample: { name: 'Acme Mail' },
  run: createWorkspace,
})

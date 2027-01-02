import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import type {
  DashboardWorkspaceUpdateInput,
  DashboardWorkspaceView,
} from '#api/types/types/dashboard-views'
import { DASHBOARD_LIMIT_IDS, DASHBOARD_NAME_MAX } from '#api/constants/dashboard'
import {
  DASHBOARD_PICTURE_CONTENT_MAX,
  DASHBOARD_PICTURE_RULE,
} from '#api/constants/dashboard-images'
import {
  DASHBOARD_EXTRA_COST_USAGE,
  DASHBOARD_EXTRA_USAGE,
  DASHBOARD_PLANS,
  dashboardExtraCostCents,
  dashboardPlanOffer,
} from '#api/constants/dashboard-plans'
import { DASHBOARD_SANDBOX_USAGE } from '#api/constants/dashboard-sandbox'
import { extraRateOf } from '#api/lib/dashboard/extra-emails'
import {
  limitRefused,
  periodOf,
  planLimitsOf,
  planNameOf,
  stopsAtLimit,
} from '#api/lib/dashboard/plan-usage'
import { dashboardName, unsubscribePageView, workspaceView } from '#api/lib/dashboard/schemas'
import { emailAddress } from '#api/lib/dashboard/email-input'
import {
  droppedPicture,
  keptPictureFile,
  pictureAddressOf,
  pictureOf,
} from '#api/lib/dashboard/pictures'
import { workspacePictureCounted, workspacePictureFits } from '#api/lib/dashboard/workspace-picture'
import type {
  DashboardContext,
  DashboardPlanRow,
  DashboardWorkspaceRow,
} from '#api/types/interfaces/dashboard'
import type { DashboardRefusal } from '#api/types/types/dashboard-sets'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { notFound } from '#api/lib/dashboard/errors'
import { countOf, isoOf } from '#api/lib/dashboard/page'
import { servicesOf } from '#api/lib/dashboard/services'
import { valuesOf } from '#api/constants/sets'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'

export const workspaceRowOf = async (context: DashboardContext): Promise<DashboardWorkspaceRow> => {
  const { workspaceId } = context.actor
  const row = await context.store.recent(DASHBOARD_COLLECTIONS.WORKSPACES, workspaceId, workspaceId)
  if (!row) throw notFound(DASHBOARD_OBJECTS.WORKSPACE, workspaceId)
  return periodOf(context.store, context.ports.now(), row)
}

const countedUsage = async (context: DashboardContext): Promise<Record<string, number>> => {
  const [domains, members] = await Promise.all([
    countOf(context, DASHBOARD_COLLECTIONS.DOMAINS),
    countOf(context, DASHBOARD_COLLECTIONS.MEMBERS),
  ])
  return {
    [DASHBOARD_LIMIT_IDS.DOMAINS]: domains,
    [DASHBOARD_LIMIT_IDS.MEMBERS]: members,
  }
}

const sandboxLimitsOf = (
  row: DashboardWorkspaceRow,
  used: number,
): DashboardWorkspaceView['limits'] => {
  const limit = planLimitsOf(row)[DASHBOARD_LIMIT_IDS.TRANSACTIONAL]
  return limit === undefined ? [] : [{ id: DASHBOARD_SANDBOX_USAGE, used, limit }]
}

const planAheadOf = ({ cancelsAt, held, next }: DashboardPlanRow) => {
  const onHold = held ? dashboardPlanOffer(held) : null
  return {
    endsAt: cancelsAt ? isoOf(cancelsAt) : null,
    next: next
      ? {
          id: next.planId,
          name: DASHBOARD_PLANS[next.planId].name,
          interval: next.interval,
          startsAt: isoOf(next.startsAt),
        }
      : null,
    onHold: onHold ? { id: onHold.id, name: onHold.name } : null,
  }
}

export const workspaceViewOf = async (
  context: DashboardContext,
  row: DashboardWorkspaceRow,
): Promise<DashboardWorkspaceView> => {
  const counted = await countedUsage(context)
  const tests = Math.max(0, row.usage[DASHBOARD_SANDBOX_USAGE] ?? 0)
  return {
    object: DASHBOARD_OBJECTS.WORKSPACE,
    id: row.id,
    name: row.name,
    slug: row.slug,
    image: pictureAddressOf(context.ports, row.image ?? null),
    named: row.named !== false,
    plan: {
      id: row.plan.id,
      name: planNameOf(row),
      renewsAt: isoOf(row.plan.renewsAt),
      interval: row.plan.interval ?? null,
      paidUntil: row.plan.paidUntil ? isoOf(row.plan.paidUntil) : null,
      ...planAheadOf(row.plan),
      owes: row.plan.owes === true,
      extraEmailCents: extraRateOf(row),
      stopsAtLimit: stopsAtLimit(row),
    },
    limits: [
      ...Object.entries(planLimitsOf(row)).map(([id, limit]) => ({
        id,
        used: Math.max(0, counted[id] ?? row.usage[id] ?? 0),
        limit,
      })),
      ...sandboxLimitsOf(row, tests),
    ],
    usage: [
      ...valuesOf(DASHBOARD_LIMIT_IDS).map((id) => ({
        id,
        used: Math.max(0, counted[id] ?? row.usage[id] ?? 0),
      })),
      { id: DASHBOARD_SANDBOX_USAGE, used: tests },
    ],
    extra: {
      emails: Math.max(0, row.usage[DASHBOARD_EXTRA_USAGE] ?? 0),
      cents: dashboardExtraCostCents(Math.max(0, row.usage[DASHBOARD_EXTRA_COST_USAGE] ?? 0)),
      limit: row.extraLimit ?? null,
    },
    viewer: {
      name: context.actor.name,
      email: context.actor.email,
      image: context.actor.image,
      kind: context.actor.kind,
      role: context.actor.role,
    },
    storage: context.store.kind,
    services: await servicesOf(context),
    unsubscribePage: row.unsubscribePage,
    billingEmail: row.billingEmail,
    replyTo: row.replyTo ?? '',
    hostImages: true,
    createdAt: isoOf(row.createdAt),
  }
}

export const refuseWhenFull = async (
  context: DashboardContext,
  limitId: string,
  used: number,
  refusal: DashboardRefusal,
) => {
  const row = await workspaceRowOf(context)
  const limit = planLimitsOf(row)[limitId]
  if (limit !== undefined && used >= limit) throw limitRefused(row, refusal)
}

export const getWorkspace = async (context: DashboardContext) =>
  workspaceViewOf(context, await workspaceRowOf(context))

export const updateWorkspace = async (
  context: DashboardContext,
  input: DashboardWorkspaceUpdateInput,
) => {
  const row = await workspaceRowOf(context)
  const held = row.image ?? null
  const now = context.ports.now()
  if (typeof input.image === 'string') {
    const size = pictureOf(input.image).bytes.length
    if (!(await workspacePictureFits(context.store, now, row.id, size))) {
      throw limitRefused(row, DASHBOARD_REFUSALS.STORAGE_FULL)
    }
  }
  const kept =
    typeof input.image === 'string'
      ? await keptPictureFile(context.ports, row.id, input.image)
      : null
  const image = kept ? kept.key : input.image === null ? null : held
  if (row.customerId && input.billingEmail && input.billingEmail !== row.billingEmail) {
    await context.ports.billing
      ?.mailTo(row.customerId, input.billingEmail)
      .catch(async (cause: unknown) => {
        await droppedPicture(context.ports, kept?.key ?? null, held)
        throw cause
      })
  }
  await context.store.adjust(DASHBOARD_COLLECTIONS.WORKSPACES, row.id, row.id, {
    at: now,
    set: {
      ...(input.name === undefined ? {} : { name: input.name, named: true }),
      ...(input.image === undefined ? {} : { image }),
      ...(input.unsubscribePage === undefined ? {} : { unsubscribePage: input.unsubscribePage }),
      ...(input.billingEmail === undefined ? {} : { billingEmail: input.billingEmail }),
      ...(input.replyTo === undefined ? {} : { replyTo: input.replyTo }),
    },
  })
  if (input.image !== undefined && image !== held) {
    await workspacePictureCounted(context.store, now, row.id, kept)
  }
  await droppedPicture(context.ports, held, image)
  return workspaceViewOf(context, await workspaceRowOf(context))
}

export const workspaceUpdateInput = z.object({
  name: dashboardName.optional().describe('A new name for the workspace.'),
  image: z
    .string()
    .max(DASHBOARD_PICTURE_CONTENT_MAX)
    .nullable()
    .optional()
    .describe(
      `A new picture for the workspace: ${DASHBOARD_PICTURE_RULE}. \`null\` removes the picture.`,
    ),
  unsubscribePage: unsubscribePageView
    .optional()
    .describe('How the unsubscribe page should look. Send every field of it.'),
  billingEmail: z
    .string()
    .trim()
    .toLowerCase()
    .email()
    .max(DASHBOARD_NAME_MAX)
    .optional()
    .describe('Where invoices and billing notices should go.'),
  replyTo: z
    .union([z.literal(''), emailAddress])
    .optional()
    .describe(
      'The address replies go to when a message names none and its template has none: every email, broadcast and automation step of the workspace. Empty to have none.',
    ),
  hostImages: z
    .boolean()
    .optional()
    .describe(
      'Kept so that programs written before 2026-12-12 still work, and it changes nothing: every image and font of your templates and broadcasts is copied, and mail links only the copy.',
    ),
})

export const workspaceGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.WORKSPACE,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve workspace',
  description:
    'The workspace this credential acts for: its plan, every limit with what is used, and who is asking.',
  ask: 'How close are we to our limits?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.WORKSPACE_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_WORKSPACE },
  input: z.object({}),
  output: workspaceView,
  sample: {},
  run: getWorkspace,
})

export const workspaceUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.WORKSPACE,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update workspace',
  description:
    'Renames the workspace, sets or removes its picture, sets where invoices go, sets the reply address its messages get by default, or replaces the page a recipient sees after they unsubscribe.',
  ask: 'Rename the workspace to Acme Mail.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.WORKSPACE_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_WORKSPACE },
  input: workspaceUpdateInput,
  output: workspaceView,
  sample: { name: 'Acme Mail' },
  run: updateWorkspace,
})

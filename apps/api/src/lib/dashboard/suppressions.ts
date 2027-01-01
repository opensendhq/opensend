import {
  DASHBOARD_CALLS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
  DASHBOARD_SUPPRESSION_REASONS,
  DASHBOARD_WEBHOOK_EVENTS,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_CURSOR_MAX,
  DASHBOARD_PAGE_SIZE,
  DASHBOARD_PAGE_SIZE_MAX,
  DASHBOARD_TEXT_MAX,
} from '#api/constants/dashboard'
import type {
  DashboardContext,
  DashboardSuppression,
  DashboardSuppressionNotAdded,
} from '#api/types/interfaces/dashboard'
import { byId, dashboardTime, removedView } from '#api/lib/dashboard/schemas'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { isoOf, removedOf } from '#api/lib/dashboard/page'
import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_SUPPRESSION_FRESH_MS } from '#api/constants/dashboard-platform'
import { refused } from '#api/lib/dashboard/errors'
import { tellerOf, told } from '#api/lib/dashboard/teller'
import { z } from 'zod'

export const suppressionView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.SUPPRESSION),
  id: z.string().describe('The id of the entry.'),
  email: z.string().describe('The address that is not sent to.'),
  reason: z
    .nativeEnum({ ...DASHBOARD_SUPPRESSION_REASONS })
    .describe('Why it is on the list: `bounce`, `complaint` or `manual` when you put it there.'),
  detail: z.string().nullable().describe('More about the reason, or `null`.'),
  removable: z
    .boolean()
    .describe('Whether the entry can be removed. One that complained cannot, unless the service a server of your own sends through allows it.'),
  createdAt: dashboardTime.describe('When the address was put on the list.'),
})

export const suppressionListView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.LIST),
  data: z.array(suppressionView).describe('The entries on this page, newest first.'),
  hasMore: z.boolean().describe('Whether more entries follow this page.'),
  next: z
    .string()
    .nullable()
    .describe('The value to send as `cursor` for the next page, or `null` at the end.'),
  connected: z.boolean().describe('Whether sending is connected. Without it the list is empty.'),
})

export const suppressionListInput = z.object({
  q: z
    .string()
    .trim()
    .max(DASHBOARD_TEXT_MAX)
    .optional()
    .describe('Only addresses that contain this text.'),
  reason: z
    .nativeEnum({ ...DASHBOARD_SUPPRESSION_REASONS })
    .optional()
    .describe('Only entries with this reason: `bounce`, `complaint` or `manual`.'),
  limit: z.coerce
    .number<number>()
    .int()
    .min(1)
    .max(DASHBOARD_PAGE_SIZE_MAX)
    .default(DASHBOARD_PAGE_SIZE)
    .describe('How many entries to return, from 1 to 100. Without it you get 25.'),
  cursor: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_CURSOR_MAX)
    .optional()
    .describe('The `next` value of the page before, to read the page after it.'),
})

export const suppressionCreateInput = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email()
    .max(DASHBOARD_TEXT_MAX)
    .describe('The address to stop sending to.'),
})

export const suppressionViewOf = (row: DashboardSuppression): z.input<typeof suppressionView> => ({
  object: DASHBOARD_OBJECTS.SUPPRESSION,
  id: row.id,
  email: row.email,
  reason: row.reason,
  detail: row.detail,
  removable: row.removable,
  createdAt: isoOf(row.createdAt),
})

export const listSuppressions = async (
  context: DashboardContext,
  input: z.output<typeof suppressionListInput>,
) => {
  const port = context.ports.suppressions
  if (!port) {
    return {
      object: DASHBOARD_OBJECTS.LIST,
      data: [],
      hasMore: false,
      next: null,
      connected: false,
    }
  }
  const page = await port.list(context.actor.workspaceId, {
    limit: input.limit,
    ...(input.q ? { q: input.q } : {}),
    ...(input.reason ? { reason: input.reason } : {}),
    ...(input.cursor ? { cursor: input.cursor } : {}),
  })
  return {
    object: DASHBOARD_OBJECTS.LIST,
    data: page.items.map(suppressionViewOf),
    hasMore: page.hasMore,
    next: page.next,
    connected: true,
  }
}

export const addSuppression = async (
  context: DashboardContext,
  input: z.output<typeof suppressionCreateInput>,
) => {
  const port = context.ports.suppressions
  if (!port) throw refused(DASHBOARD_REFUSALS.PLATFORM_NOT_LINKED)
  const { workspaceId } = context.actor
  const freshFrom = context.ports.now() - DASHBOARD_SUPPRESSION_FRESH_MS
  const added = await port.add(workspaceId, input.email)
  const shown = suppressionViewOf(added)
  if (!port.tellsAdded && added.createdAt >= freshFrom) {
    await told(tellerOf(context), workspaceId, [
      { type: DASHBOARD_WEBHOOK_EVENTS.SUPPRESSION_ADDED, data: { ...shown } },
    ])
  }
  return shown
}

export const addSuppressions = async (
  context: DashboardContext,
  emails: string[],
): Promise<DashboardSuppressionNotAdded[]> => {
  const { ports } = context
  const port = ports.suppressions
  if (!port?.together) throw refused(DASHBOARD_REFUSALS.PLATFORM_NOT_LINKED)
  const { workspaceId } = context.actor
  const freshFrom = ports.now() - DASHBOARD_SUPPRESSION_FRESH_MS
  const { added, notAdded } = await port.together.add(workspaceId, emails)
  const fresh = port.tellsAdded ? [] : added.filter(({ createdAt }) => createdAt >= freshFrom)
  await told(
    tellerOf({ ...context, ports: { ...ports, queuesWebhooks: true } }),
    workspaceId,
    fresh.map((entry) => ({
      type: DASHBOARD_WEBHOOK_EVENTS.SUPPRESSION_ADDED,
      data: { ...suppressionViewOf(entry) },
    })),
  )
  return notAdded
}

export const removeSuppression = async (
  context: DashboardContext,
  input: z.output<typeof byId>,
) => {
  const port = context.ports.suppressions
  if (!port) throw refused(DASHBOARD_REFUSALS.PLATFORM_NOT_LINKED)
  const entry = await port.get(context.actor.workspaceId, input.id)
  await port.remove(context.actor.workspaceId, input.id)
  await told(tellerOf(context), context.actor.workspaceId, [
    { type: DASHBOARD_WEBHOOK_EVENTS.SUPPRESSION_REMOVED, data: { ...suppressionViewOf(entry) } },
  ])
  return removedOf(DASHBOARD_OBJECTS.SUPPRESSION, input.id)
}

export const suppressionsList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.SUPPRESSIONS,
  call: DASHBOARD_CALLS.LIST,
  title: 'List suppressed addresses',
  description:
    'The addresses the workspace does not send to: the ones that bounced, the ones that complained and the ones added by hand. Newest first, a page at a time: pass next as cursor for the following page.',
  ask: 'Which addresses are we not sending to because they bounced?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.SUPPRESSIONS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_SUPPRESSIONS },
  input: suppressionListInput,
  output: suppressionListView,
  sample: { reason: DASHBOARD_SUPPRESSION_REASONS.BOUNCE, limit: 20 },
  run: listSuppressions,
})

export const suppressionsCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.SUPPRESSIONS,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Suppress an address',
  description: 'Adds an address to the suppression list, so nothing is sent to it any more.',
  ask: 'Stop sending to ada@example.com.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.SUPPRESSIONS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_SUPPRESSIONS },
  input: suppressionCreateInput,
  output: suppressionView,
  sample: { email: 'ada@example.com' },
  run: addSuppression,
})

export const suppressionsRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.SUPPRESSIONS,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Remove a suppressed address',
  description:
    'Takes an address off the suppression list, so it can be sent to again. One whose `removable` is `false`, such as one that complained, is refused with `suppression_refused`.',
  ask: 'Let us send to ada@example.com again.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.SUPPRESSIONS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_SUPPRESSION },
  input: byId,
  output: removedView,
  asTool: {
    description:
      'Takes one address off the suppression list, when the person it belongs to asked for mail again. One whose `removable` is `false`, such as one that complained, is refused with `suppression_refused`.',
  },
  sample: { id: 'sup_01' },
  run: removeSuppression,
})

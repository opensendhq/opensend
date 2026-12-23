import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_DELIVERY_STATES,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
  DASHBOARD_WEBHOOK_EVENTS,
  DASHBOARD_WEBHOOK_FORMATS,
  DASHBOARD_WEBHOOK_STATUSES,
} from '#api/constants/dashboard-sets'
import {
  DASHBOARD_WEBHOOK_SAMPLE,
  DASHBOARD_WEBHOOK_SAMPLES,
  DASHBOARD_WEBHOOK_SECRET_NATIVE_MESSAGE,
  DASHBOARD_WEBHOOK_SVIX_SECRET,
} from '#api/constants/dashboard-webhooks'
import type {
  DashboardContext,
  DashboardWebhookDeliveryRow,
  DashboardWebhookRow,
} from '#api/types/interfaces/dashboard'
import { byId, dashboardTime, listOf, pageInput, removedView } from '#api/lib/dashboard/schemas'
import { DASHBOARD_TEXT_MAX, DASHBOARD_WEBHOOK_SECRET_PREFIX } from '#api/constants/dashboard'
import { changedRow } from '#api/lib/dashboard/changed-row'
import { isoOf, pageOf, removedOf } from '#api/lib/dashboard/page'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import {
  attemptDelivery,
  deliverTo,
  keptWebhookSecret,
  webhookFormatOf,
} from '#api/lib/dashboard/webhook-delivery'
import { invalidBecause, notFound, refused } from '#api/lib/dashboard/errors'
import { publicAddressOf } from '#api/lib/dashboard/public-address'
import { API_PATHS } from '#api/constants/api-paths'
import { valuesOf } from '#api/constants/sets'
import { z } from 'zod'

export const webhookView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.WEBHOOK),
  id: z.string().describe('The id of the webhook.'),
  url: z.string().describe('The address events are posted to.'),
  events: z
    .array(z.nativeEnum({ ...DASHBOARD_WEBHOOK_EVENTS }))
    .describe('The events it is told about.'),
  status: z
    .nativeEnum({ ...DASHBOARD_WEBHOOK_STATUSES })
    .describe('`enabled` while events are posted to it, `disabled` when it is switched off.'),
  format: z
    .nativeEnum({ ...DASHBOARD_WEBHOOK_FORMATS })
    .describe(
      'How an event is written and signed: `native` is this API, `resend` is the headers, signature and body an endpoint built for Resend expects.',
    ),
  lastDeliveryAt: dashboardTime
    .nullable()
    .describe('When an event was last posted to it, or `null`.'),
  lastStatus: z
    .number()
    .int()
    .nullable()
    .describe(
      'The HTTP status your address answered with last time, 0 when it did not answer, or `null` before the first post.',
    ),
  createdAt: dashboardTime.describe('When the webhook was added.'),
})

export const webhookDeliveryView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.WEBHOOK_DELIVERY),
  id: z.string().describe('The id of the delivery.'),
  webhookId: z.string().describe('The id of the webhook it was for.'),
  type: z.nativeEnum({ ...DASHBOARD_WEBHOOK_EVENTS }).describe('The event that was posted.'),
  state: z
    .nativeEnum({ ...DASHBOARD_DELIVERY_STATES })
    .describe(
      '`pending` while it is still being tried, `delivered` once your address answered 2xx, `failed` after the last try.',
    ),
  status: z
    .number()
    .int()
    .describe('The HTTP status of the last answer, or 0 when there was none.'),
  attempts: z.number().int().nonnegative().describe('How many times it has been tried.'),
  error: z.string().describe('What went wrong on the last try. Empty when nothing did.'),
  nextAttemptAt: dashboardTime.nullable().describe('When it is tried again, or `null`.'),
  createdAt: dashboardTime.describe('When the event happened.'),
})

export const webhookDeliveriesInput = pageInput.merge(byId)

export const webhookDeliveryInput = byId.extend({
  deliveryId: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_TEXT_MAX)
    .describe('The id of the delivery, as the list of deliveries gives it.'),
})

export const webhookCreatedView = webhookView.extend({
  secret: z
    .string()
    .describe(
      'The secret to check signatures with. It is shown this once and cannot be read again.',
    ),
})

export const webhookListInput = pageInput.extend({
  status: z
    .nativeEnum({ ...DASHBOARD_WEBHOOK_STATUSES })
    .optional()
    .describe('Only webhooks in this state: `enabled` or `disabled`.'),
})

const webhookEvents = z.array(z.nativeEnum({ ...DASHBOARD_WEBHOOK_EVENTS })).min(1)

export const webhookCreateInput = z.object({
  url: z
    .string()
    .trim()
    .url()
    .max(DASHBOARD_TEXT_MAX)
    .describe('A public `https://` address of yours that takes a POST.'),
  events: webhookEvents
    .default(valuesOf(DASHBOARD_WEBHOOK_EVENTS))
    .describe('The events to be told about. Without it the webhook gets every event.'),
  format: z
    .nativeEnum({ ...DASHBOARD_WEBHOOK_FORMATS })
    .default(DASHBOARD_WEBHOOK_FORMATS.NATIVE)
    .describe(
      'How an event is written and signed. `resend` sends the `svix-id`, `svix-timestamp` and `svix-signature` headers and the body an endpoint built for Resend already reads. Without it, `native`.',
    ),
  secret: z
    .string()
    .trim()
    .regex(DASHBOARD_WEBHOOK_SVIX_SECRET)
    .optional()
    .describe(
      'The signing secret the endpoint already checks with, as Resend gave it: `whsec_` and Base64. Only for the `resend` format. Without it a new secret is made.',
    ),
})

export const webhookUpdateInput = byId.extend({
  url: z.string().trim().url().max(DASHBOARD_TEXT_MAX).optional().describe('A new address.'),
  events: webhookEvents.optional().describe('The events to be told about from now on.'),
  status: z
    .nativeEnum({ ...DASHBOARD_WEBHOOK_STATUSES })
    .optional()
    .describe('`enabled` to post events, `disabled` to stop.'),
  format: z
    .nativeEnum({ ...DASHBOARD_WEBHOOK_FORMATS })
    .optional()
    .describe('`native` or `resend`: how events are written and signed from now on.'),
})

export const webhookViewOf = (row: DashboardWebhookRow): z.input<typeof webhookView> => ({
  object: DASHBOARD_OBJECTS.WEBHOOK,
  id: row.id,
  url: row.url,
  events: row.events,
  status: row.status,
  format: webhookFormatOf(row),
  lastDeliveryAt: row.lastDeliveryAt === null ? null : isoOf(row.lastDeliveryAt),
  lastStatus: row.lastStatus,
  createdAt: isoOf(row.createdAt),
})

const deliveryViewOf = (row: DashboardWebhookDeliveryRow): z.input<typeof webhookDeliveryView> => ({
  object: DASHBOARD_OBJECTS.WEBHOOK_DELIVERY,
  id: row.id,
  webhookId: row.webhookId,
  type: row.type,
  state: row.state,
  status: row.status,
  attempts: row.attempts,
  error: row.error,
  nextAttemptAt: row.nextAttemptAt === null ? null : isoOf(row.nextAttemptAt),
  createdAt: isoOf(row.createdAt),
})

const secure = (url: string): string => {
  if (!publicAddressOf(url)) throw refused(DASHBOARD_REFUSALS.WEBHOOK_URL)
  return url
}

const webhookOf = async (context: DashboardContext, id: string): Promise<DashboardWebhookRow> => {
  const row = await context.store.get(DASHBOARD_COLLECTIONS.WEBHOOKS, context.actor.workspaceId, id)
  if (!row) throw notFound(DASHBOARD_OBJECTS.WEBHOOK, id)
  return row
}

export const listWebhooks = (context: DashboardContext, input: z.output<typeof webhookListInput>) =>
  pageOf(context, DASHBOARD_COLLECTIONS.WEBHOOKS, input, { status: input.status }, webhookViewOf)

export const createWebhook = async (
  context: DashboardContext,
  input: z.output<typeof webhookCreateInput>,
) => {
  if (input.secret && input.format !== DASHBOARD_WEBHOOK_FORMATS.RESEND) {
    throw invalidBecause(DASHBOARD_WEBHOOK_SECRET_NATIVE_MESSAGE)
  }
  const now = context.ports.now()
  const id = context.ports.id(DASHBOARD_ID_PREFIXES.WEBHOOK)
  const url = secure(input.url)
  const secret = input.secret ?? context.ports.secret(DASHBOARD_WEBHOOK_SECRET_PREFIX)
  const row = await context.store.put(DASHBOARD_COLLECTIONS.WEBHOOKS, {
    id,
    workspaceId: context.actor.workspaceId,
    createdAt: now,
    updatedAt: now,
    url,
    events: [...new Set(input.events)],
    status: DASHBOARD_WEBHOOK_STATUSES.ENABLED,
    format: input.format,
    secret: await keptWebhookSecret(context.ports, secret),
    lastDeliveryAt: null,
    lastStatus: null,
  })
  return { ...webhookViewOf(row), secret }
}

export const testWebhook = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await webhookOf(context, input.id)
  const type = row.events[0] ?? DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELIVERED
  return deliveryViewOf(
    await deliverTo(
      context.store,
      context.ports,
      row,
      type,
      context.ports.id(DASHBOARD_ID_PREFIXES.EVENT),
      DASHBOARD_WEBHOOK_SAMPLES[type] ?? DASHBOARD_WEBHOOK_SAMPLE,
    ),
  )
}

export const listWebhookDeliveries = async (
  context: DashboardContext,
  input: z.output<typeof webhookDeliveriesInput>,
) => {
  const row = await webhookOf(context, input.id)
  return pageOf(
    context,
    DASHBOARD_COLLECTIONS.WEBHOOK_DELIVERIES,
    input,
    { webhookId: row.id },
    deliveryViewOf,
  )
}

export const redeliverWebhookDelivery = async (
  context: DashboardContext,
  input: z.output<typeof webhookDeliveryInput>,
) => {
  const hook = await webhookOf(context, input.id)
  const delivery = await context.store.get(
    DASHBOARD_COLLECTIONS.WEBHOOK_DELIVERIES,
    hook.workspaceId,
    input.deliveryId,
  )
  if (!delivery || delivery.webhookId !== hook.id) {
    throw notFound(DASHBOARD_OBJECTS.WEBHOOK_DELIVERY, input.deliveryId)
  }
  return deliveryViewOf(await attemptDelivery(context.store, context.ports, hook, delivery))
}

export const updateWebhook = async (
  context: DashboardContext,
  input: z.output<typeof webhookUpdateInput>,
) => {
  const changed = await changedRow(context.store, DASHBOARD_COLLECTIONS.WEBHOOKS, {
    read: () =>
      context.store.get(DASHBOARD_COLLECTIONS.WEBHOOKS, context.actor.workspaceId, input.id),
    change: (row) => ({
      ...row,
      updatedAt: context.ports.now(),
      url: input.url ? secure(input.url) : row.url,
      events: input.events ? [...new Set(input.events)] : row.events,
      status: input.status ?? row.status,
      format: input.format ?? webhookFormatOf(row),
    }),
  })
  if (!changed) throw notFound(DASHBOARD_OBJECTS.WEBHOOK, input.id)
  return webhookViewOf(changed.after)
}

export const removeWebhook = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await webhookOf(context, input.id)
  await context.store.remove(DASHBOARD_COLLECTIONS.WEBHOOKS, row.workspaceId, row.id)
  return removedOf(DASHBOARD_OBJECTS.WEBHOOK, row.id)
}

export const webhooksCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.WEBHOOKS,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Add webhook',
  description:
    'Adds an endpoint that is told about the events you pick. One event goes to at most 100 endpoints: the newest that asked for it. The signing secret is in this answer and is never shown again.',
  ask: 'Post delivered and bounced events to example.com/hooks/mail.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.WEBHOOKS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_WEBHOOKS },
  input: webhookCreateInput,
  output: webhookCreatedView,
  sample: {
    url: 'https://example.com/hooks/mail',
    events: [DASHBOARD_WEBHOOK_EVENTS.EMAIL_DELIVERED, DASHBOARD_WEBHOOK_EVENTS.EMAIL_BOUNCED],
  },
  run: createWebhook,
})

export const webhooksList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.WEBHOOKS,
  call: DASHBOARD_CALLS.LIST,
  title: 'List webhooks',
  description: 'The endpoints of the workspace with the events each one receives.',
  ask: 'Which endpoints receive events?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.WEBHOOKS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_WEBHOOKS },
  input: webhookListInput,
  output: listOf(webhookView),
  sample: {},
  run: listWebhooks,
})

export const webhooksUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.WEBHOOKS,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update webhook',
  description:
    'Changes the address, the events, the format or whether an endpoint is switched on. An automation whose webhook step names a switched-off endpoint is paused when a run reaches that step.',
  ask: 'Switch wh_01 off.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.WEBHOOKS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_WEBHOOK },
  input: webhookUpdateInput,
  output: webhookView,
  sample: { id: 'wh_01', status: DASHBOARD_WEBHOOK_STATUSES.DISABLED },
  run: updateWebhook,
})

export const webhooksRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.WEBHOOKS,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete webhook',
  description:
    'Deletes an endpoint. It is told about nothing from then on, and an automation whose webhook step names it is paused when a run reaches that step.',
  ask: 'Delete wh_01.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.WEBHOOKS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_WEBHOOK },
  input: byId,
  output: removedView,
  sample: { id: 'wh_01' },
  run: removeWebhook,
})

export const webhooksTest = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.WEBHOOKS,
  call: DASHBOARD_CALLS.TEST,
  title: 'Send test event',
  description:
    'Posts one signed sample of the first event an endpoint asked for and answers with what the endpoint said. An email event gets only a short sample with the id, the sender, the recipients and the subject of an email, while any other event gets sample data shaped like the real event. A test that is not answered with 2xx is tried again later, like any delivery.',
  ask: 'Send a test event to wh_01.',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { openWorld: true },
  scope: DASHBOARD_SCOPES.WEBHOOKS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_WEBHOOK_TEST },
  input: byId,
  output: webhookDeliveryView,
  sample: { id: 'wh_01' },
  run: testWebhook,
})

export const webhooksDeliveries = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.WEBHOOKS,
  call: DASHBOARD_CALLS.DELIVERIES,
  title: 'List webhook deliveries',
  description: 'What was posted to an endpoint, newest first, with the answer and the tries.',
  ask: 'Which events failed to reach wh_01?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.WEBHOOKS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_WEBHOOK_DELIVERIES },
  input: webhookDeliveriesInput,
  output: listOf(webhookDeliveryView),
  sample: { id: 'wh_01' },
  run: listWebhookDeliveries,
})

export const webhooksRedeliver = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.WEBHOOKS,
  call: DASHBOARD_CALLS.REDELIVER,
  title: 'Redeliver webhook event',
  description:
    'Posts one delivery to its endpoint again, now: the same event with the same id, under a new signature, so an endpoint that keeps the ids it has seen can tell a repeat from a new event. It counts as one more try. A try that is not answered with 2xx is tried again later while the delivery has tries left, and one with none left stays failed. Use it once an endpoint that failed is fixed.',
  ask: 'Redeliver the failed delivery evt_01:wh_01 to wh_01.',
  effect: DASHBOARD_EFFECTS.WRITE,
  hints: { openWorld: true },
  scope: DASHBOARD_SCOPES.WEBHOOKS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_WEBHOOK_REDELIVER },
  input: webhookDeliveryInput,
  output: webhookDeliveryView,
  sample: { id: 'wh_01', deliveryId: 'evt_01:wh_01' },
  run: redeliverWebhookDelivery,
})

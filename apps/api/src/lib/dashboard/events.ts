import {
  DASHBOARD_EVENT_FIELD_TYPES,
  DASHBOARD_EVENT_LOG_RECENT,
  DASHBOARD_EVENT_RESERVED,
  DASHBOARD_EVENT_SEND_CALL,
  DASHBOARD_SYSTEM_EVENT_PREFIXES,
  dashboardEventId,
} from '#api/constants/dashboard-automations'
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
import { DASHBOARD_NAME_MAX } from '#api/constants/dashboard'
import { DASHBOARD_IDEMPOTENCY_KEY } from '#api/constants/dashboard-emails'
import { begun } from '#api/lib/dashboard/ask-once'
import { listenersIn, signalNow } from '#api/lib/dashboard/automation-engine'
import {
  eventDataSchema,
  eventNameSchema,
  eventReceiptView,
  eventSchemaSchema,
  eventView,
} from '#api/lib/dashboard/automation-schemas'
import { eventViewOf, receiptViewOf } from '#api/lib/dashboard/automation-views'
import { changedRow } from '#api/lib/dashboard/changed-row'
import { blankEvent, eventDataFit, eventReceived } from '#api/lib/dashboard/event-rows'
import { notFound, refused, refusedBecause } from '#api/lib/dashboard/errors'
import { idempotent } from '#api/lib/dashboard/idempotency'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { pageOf, removedOf } from '#api/lib/dashboard/page'
import { dashboardId, listOf, pageInput, removedView } from '#api/lib/dashboard/schemas'
import type {
  DashboardEventAsked,
  DashboardEventLogRow,
  DashboardEventRow,
  DashboardSignal,
} from '#api/types/interfaces/dashboard-automations'
import type { DashboardContactRow, DashboardContext } from '#api/types/interfaces/dashboard'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'

const ownName = eventNameSchema.refine(
  (name) => !DASHBOARD_SYSTEM_EVENT_PREFIXES.some((prefix) => name.startsWith(prefix)),
  DASHBOARD_EVENT_RESERVED,
)

const eventRef = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_NAME_MAX)
    .describe('The id or the name of the event.'),
})

export const eventCreateInput = z.object({
  name: ownName.describe(
    'A name for the event, such as `order.paid`: up to 64 letters, digits, dots, dashes, colons and underscores, starting with a letter or a digit. Names that start with `contact.`, `email.` or `automation.` belong to the built-in events and are refused.',
  ),
  schema: eventSchemaSchema
    .optional()
    .describe(
      'The type each value of its data has to have when it is given, by name: `string`, `number`, `boolean` or `date`. A value that reads as its type, such as `"49"` for a number, is turned into it. Without it the event takes any data.',
    ),
})

export const eventUpdateInput = eventRef.extend({
  schema: eventSchemaSchema
    .nullable()
    .describe('The type each value of its data has to have when it is given, by name, or `null` to take any data.'),
})

export const eventSendInput = z.object({
  name: ownName.describe('The name of the event, such as `order.paid`. A new name is defined as it is sent. Names that start with `contact.`, `email.` or `automation.` belong to the built-in events and are refused.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email()
    .max(DASHBOARD_NAME_MAX)
    .optional()
    .describe('The address of the person it is about. Give this or `contactId`.'),
  contactId: dashboardId.optional().describe('The id of the contact it is about. Give this or `email`.'),
  data: eventDataSchema
    .optional()
    .describe(
      'Values that come with the event, up to 10 KB. They fill `{{name}}` slots in emails and can be tested by conditions.',
    ),
  idempotencyKey: z
    .string()
    .regex(DASHBOARD_IDEMPOTENCY_KEY)
    .optional()
    .describe(
      'A key of your own that makes a repeat of this request answer with the first result and start nothing. The `Idempotency-Key` header does the same.',
    ),
})

export const eventDetailView = eventView.extend({
  recent: z
    .array(eventReceiptView)
    .describe('The latest times it was sent, newest first, with what each one set off.'),
})

const eventRowOf = async (context: DashboardContext, ref: string): Promise<DashboardEventRow> => {
  const { workspaceId } = context.actor
  const rows = await context.store.getMany(DASHBOARD_COLLECTIONS.EVENTS, workspaceId, [
    ref,
    dashboardEventId(ref),
  ])
  const row = rows.find(({ id }) => id === ref) ?? rows[0]
  if (!row) throw notFound(DASHBOARD_OBJECTS.EVENT, ref)
  return row
}

const fitted = (
  data: Record<string, unknown>,
  schema: DashboardEventRow['schema'],
): Record<string, unknown> => {
  const fit = eventDataFit(data, schema)
  if (typeof fit === 'string') throw refusedBecause(DASHBOARD_REFUSALS.EVENT_DATA, fit)
  return fit
}

export const listEvents = (context: DashboardContext, input: z.output<typeof pageInput>) =>
  pageOf(context, DASHBOARD_COLLECTIONS.EVENTS, input, {}, eventViewOf)

export const createEvent = async (
  context: DashboardContext,
  input: z.output<typeof eventCreateInput>,
) => {
  const now = context.ports.now()
  const row: DashboardEventRow = {
    ...blankEvent(context.actor.workspaceId, dashboardEventId(input.name), input.name, now),
    schema: input.schema ?? null,
  }
  if (!(await context.store.insert(DASHBOARD_COLLECTIONS.EVENTS, row))) {
    throw refused(DASHBOARD_REFUSALS.EVENT_TAKEN)
  }
  return eventViewOf(row)
}

export const getEvent = async (context: DashboardContext, input: z.output<typeof eventRef>) => {
  const row = await eventRowOf(context, input.id)
  const recent = await context.store.rows(DASHBOARD_COLLECTIONS.EVENT_LOGS, {
    workspaceId: row.workspaceId,
    filters: { name: row.name },
    limit: DASHBOARD_EVENT_LOG_RECENT,
    offset: 0,
  })
  return { ...eventViewOf(row), recent: recent.map(receiptViewOf) }
}

export const updateEvent = async (
  context: DashboardContext,
  input: z.output<typeof eventUpdateInput>,
) => {
  const changed = await changedRow(context.store, DASHBOARD_COLLECTIONS.EVENTS, {
    read: () => eventRowOf(context, input.id),
    change: (row) => ({ ...row, updatedAt: context.ports.now(), schema: input.schema }),
  })
  if (!changed) throw notFound(DASHBOARD_OBJECTS.EVENT, input.id)
  return eventViewOf(changed.after)
}

export const removeEvent = async (context: DashboardContext, input: z.output<typeof eventRef>) => {
  const row = await eventRowOf(context, input.id)
  await context.store.remove(DASHBOARD_COLLECTIONS.EVENTS, row.workspaceId, row.id)
  return removedOf(DASHBOARD_OBJECTS.EVENT, row.id)
}

const contactOf = async (
  context: DashboardContext,
  id: string | undefined,
): Promise<DashboardContactRow | null> => {
  if (!id) return null
  const contact = await context.store.get(
    DASHBOARD_COLLECTIONS.CONTACTS,
    context.actor.workspaceId,
    id,
  )
  if (!contact) throw refused(DASHBOARD_REFUSALS.CONTACT_MISSING)
  return contact
}

const eventAsked = async (
  context: DashboardContext,
  input: z.output<typeof eventSendInput>,
): Promise<DashboardEventAsked> => {
  const { store } = context
  const { workspaceId } = context.actor
  const listeners = begun(listenersIn(store, workspaceId))
  const [contact, known] = await Promise.all([
    contactOf(context, input.contactId),
    store.get(DASHBOARD_COLLECTIONS.EVENTS, workspaceId, dashboardEventId(input.name)),
  ])
  return { contact, known, listeners }
}

const received = async (
  context: DashboardContext,
  input: z.output<typeof eventSendInput>,
  { contact, known, listeners }: DashboardEventAsked,
): Promise<DashboardEventLogRow> => {
  const { store, ports, defer } = context
  const { workspaceId } = context.actor
  const email = contact?.email ?? input.email
  if (!email) throw refused(DASHBOARD_REFUSALS.PERSON_MISSING)
  const signal: DashboardSignal = {
    workspaceId,
    name: input.name,
    email,
    contactId: contact?.id ?? null,
    audienceId: null,
    data: fitted(input.data ?? {}, known?.schema ?? null),
    depth: 0,
  }
  const recorded = begun(eventReceived(store, ports, signal))
  const report = await signalNow(store, ports, signal, { listeners, recorded, defer })
  return { ...(await recorded), ...report }
}

const reportKept = async (
  { store }: DashboardContext,
  entry: DashboardEventLogRow,
): Promise<void> => {
  if (entry.started + entry.resumed + entry.exited === 0) return
  await store.replace(DASHBOARD_COLLECTIONS.EVENT_LOGS, entry)
}

export const sendEvent = async (
  context: DashboardContext,
  input: z.output<typeof eventSendInput>,
) => {
  const asked = begun(eventAsked(context, input))
  const guard = await idempotent<z.input<typeof eventReceiptView>>(
    context,
    DASHBOARD_EVENT_SEND_CALL,
    input,
  )
  if (guard.replayed) return guard.replayed
  try {
    const entry = await received(context, input, await asked)
    const answer = receiptViewOf(entry)
    await Promise.all([reportKept(context, entry), guard.keep(answer)])
    return answer
  } catch (cause) {
    await guard.drop()
    throw cause
  }
}

export const eventsSend = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.EVENTS,
  call: DASHBOARD_CALLS.SEND,
  title: 'Send event',
  description:
    'Tells the workspace that something happened to one person. Every active automation that listens for the event starts a run, runs that wait for it go on, and runs it is an exit for end. The answer says how many of each.',
  ask: 'Record that ada@example.com paid for an order.',
  effect: DASHBOARD_EFFECTS.SEND,
  scope: DASHBOARD_SCOPES.EVENTS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_EVENT_SEND },
  input: eventSendInput,
  output: eventReceiptView,
  sample: { name: 'order.paid', email: 'ada@example.com', data: { order_id: '1042', total: 49 } },
  run: sendEvent,
})

export const eventsCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.EVENTS,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Define event',
  description:
    'Defines an event before it is sent, with the types its data has to carry. An event that is sent without being defined defines itself, with no types, and `events.update` gives it types later. A name the workspace already has is refused.',
  ask: 'Define an event called trial.started with a plan and an end date.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.EVENTS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_EVENTS },
  input: eventCreateInput,
  output: eventView,
  sample: {
    name: 'trial.started',
    schema: {
      plan: DASHBOARD_EVENT_FIELD_TYPES.STRING,
      ends_at: DASHBOARD_EVENT_FIELD_TYPES.DATE,
    },
  },
  run: createEvent,
})

export const eventsList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.EVENTS,
  call: DASHBOARD_CALLS.LIST,
  title: 'List events',
  description:
    'The events the workspace knows, newest first, each with how often it was sent and when last.',
  ask: 'Which events has this workspace received?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EVENTS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_EVENTS },
  input: pageInput,
  output: listOf(eventView),
  sample: {},
  run: listEvents,
})

export const eventsGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.EVENTS,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve event',
  description:
    'One event by its id or its name, with the latest times it was sent and what each one set off.',
  ask: 'When was order.paid last sent, and what did it start?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.EVENTS_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_EVENT },
  input: eventRef,
  output: eventDetailView,
  sample: { id: 'order.paid' },
  run: getEvent,
})

export const eventsUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.EVENTS,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update event',
  description: 'Changes the types the data of an event has to carry, or clears them.',
  ask: 'Make order.paid take a total as a number.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.EVENTS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_EVENT },
  input: eventUpdateInput,
  output: eventView,
  sample: { id: 'order.paid', schema: { total: DASHBOARD_EVENT_FIELD_TYPES.NUMBER } },
  run: updateEvent,
})

export const eventsRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.EVENTS,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete event',
  description:
    'Forgets an event and its types. Automations that listen for its name keep listening, and sending it again defines it again, with `received` counted from 0. The times it was received are kept, and `events.get` shows them again once the event is back.',
  ask: 'Delete the event cart.abandoned.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.EVENTS_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_EVENT },
  input: eventRef,
  output: removedView,
  sample: { id: 'cart.abandoned' },
  run: removeEvent,
})

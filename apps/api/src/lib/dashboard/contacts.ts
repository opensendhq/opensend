import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_CONTACT_STATUSES,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import type {
  DashboardAudienceRow,
  DashboardContactRow,
  DashboardContext,
} from '#api/types/interfaces/dashboard'
import {
  dashboardId,
  dashboardTime,
  listOf,
  pageInput,
  removedView,
} from '#api/lib/dashboard/schemas'
import {
  DASHBOARD_AUDIENCE_DATA_KEY,
  DASHBOARD_PROPERTIES_MANY,
  DASHBOARD_SYSTEM_EVENTS,
} from '#api/constants/dashboard-automations'
import {
  DASHBOARD_CONTACT_AUDIENCES_MAX,
  DASHBOARD_CONTACT_AUDIENCES_MESSAGE,
  DASHBOARD_TOPIC_CHOICES,
  DASHBOARD_UNSUBSCRIBE_REASONS,
  dashboardMembershipId,
} from '#api/constants/dashboard-people'
import {
  changeContact,
  contactIdOf,
  contactNamed,
  contactRoomOf,
  contactSignal,
  contactSignalsOf,
  dropContact,
  joinAudience,
  leaveAudience,
  placeContact,
  propertiesFit,
} from '#api/lib/dashboard/contact-rows'
import {
  contactPropertiesSchema,
  contactPropertyChangesSchema,
} from '#api/lib/dashboard/automation-schemas'
import { pageOf, removedOf } from '#api/lib/dashboard/page'
import { tellerOf } from '#api/lib/dashboard/teller'
import { contactViewOf } from '#api/lib/dashboard/people-views'
import { DASHBOARD_NAME_MAX } from '#api/constants/dashboard'
import type {
  DashboardAutomationListener,
  DashboardSignal,
} from '#api/types/interfaces/dashboard-automations'
import type { DashboardContactPropertyRow } from '#api/types/interfaces/dashboard-people'
import type { DashboardSystemEvent } from '#api/types/types/dashboard-automations'
import { invalidBecause, notFound, refused } from '#api/lib/dashboard/errors'
import { limitRefusedNow } from '#api/lib/dashboard/plan-usage'
import { begun } from '#api/lib/dashboard/ask-once'
import { listenersIn, systemSignals } from '#api/lib/dashboard/automation-engine'
import { propertiesOf, propertyProblem } from '#api/lib/dashboard/properties'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { topicsKnown } from '#api/lib/dashboard/topics'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'

export const contactView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.CONTACT),
  id: z.string().describe('The id of the contact.'),
  email: z.string().describe('The address of the contact. A workspace holds an address once.'),
  firstName: z.string().describe('The first name of the contact. Empty when it is not known.'),
  lastName: z.string().describe('The last name of the contact. Empty when it is not known.'),
  status: z
    .nativeEnum({ ...DASHBOARD_CONTACT_STATUSES })
    .describe('`subscribed` while the contact gets broadcasts, `unsubscribed` after they leave.'),
  unsubscribedAt: dashboardTime.nullable().describe('When the contact unsubscribed, or `null`.'),
  unsubscribeReason: z
    .nativeEnum({ ...DASHBOARD_UNSUBSCRIBE_REASONS })
    .nullable()
    .describe(
      'Why the contact unsubscribed, as they answered on the unsubscribe page: `too_many_emails`, `not_for_me`, `never_signed_up` or `other`. `null` when they gave no answer or left another way, such as from their mail app or through the API, and while they are subscribed. Subscribing again clears it.',
    ),
  properties: contactPropertiesSchema.describe(
    'Values of your own on the contact, by name. Automations can test them, and broadcasts and automations fill `{{name}}` slots with them.',
  ),
  audienceIds: z.array(z.string()).describe('The ids of the audiences the contact is in.'),
  topics: z
    .record(z.string(), z.nativeEnum({ ...DASHBOARD_TOPIC_CHOICES }))
    .describe(
      'What the contact chose for a topic, by the id of the topic: `opt_in` or `opt_out`. A topic that is not here follows its own default.',
    ),
  createdAt: dashboardTime.describe('When the contact was added.'),
  updatedAt: dashboardTime.describe('When the contact last changed.'),
})

const contactName = z.string().trim().max(DASHBOARD_NAME_MAX)

const contactNamedBy = z
  .string()
  .trim()
  .min(1)
  .max(DASHBOARD_NAME_MAX)
  .describe('The id of the contact, or their address.')

export const contactRef = z.object({ id: contactNamedBy })

export const contactListInput = pageInput.extend({
  audienceId: dashboardId
    .optional()
    .describe('Only the contacts in this audience. Without it, every contact of the workspace.'),
  status: z
    .nativeEnum({ ...DASHBOARD_CONTACT_STATUSES })
    .optional()
    .describe('Only contacts in this state: `subscribed` or `unsubscribed`.'),
})

export const contactCreateInput = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email()
    .max(DASHBOARD_NAME_MAX)
    .describe('The address of the contact. A workspace holds an address once.'),
  firstName: contactName
    .default('')
    .describe('The first name, used for `{{first_name}}` in broadcasts.'),
  lastName: contactName
    .default('')
    .describe('The last name, used for `{{last_name}}` in broadcasts.'),
  status: z
    .nativeEnum({ ...DASHBOARD_CONTACT_STATUSES })
    .default(DASHBOARD_CONTACT_STATUSES.SUBSCRIBED)
    .describe('`subscribed` or `unsubscribed`. Without it the contact is subscribed.'),
  properties: contactPropertiesSchema
    .default({})
    .describe(
      'Values of your own, by name, such as `{ "plan": "pro" }`: text, numbers and true or false. Up to 50.',
    ),
  audienceIds: z
    .array(dashboardId)
    .max(DASHBOARD_CONTACT_AUDIENCES_MAX)
    .default([])
    .describe('The ids of the audiences to put the contact in. Without it, in none.'),
  topics: z
    .record(dashboardId, z.nativeEnum({ ...DASHBOARD_TOPIC_CHOICES }))
    .default({})
    .describe(
      'What the contact chose for a topic, by the id of the topic: `opt_in` or `opt_out`. A topic left out follows its own default.',
    ),
})

export const contactUpdateInput = contactRef.extend({
  firstName: contactName.optional().describe('A new first name.'),
  lastName: contactName.optional().describe('A new last name.'),
  status: z
    .nativeEnum({ ...DASHBOARD_CONTACT_STATUSES })
    .optional()
    .describe('`subscribed` or `unsubscribed`.'),
  properties: contactPropertyChangesSchema
    .optional()
    .describe(
      'Properties to set, by name. `null` removes one. The others stay as they are. A contact holds up to 50, and a change that would leave it with more is refused.',
    ),
  topics: z
    .record(dashboardId, z.nativeEnum({ ...DASHBOARD_TOPIC_CHOICES }).nullable())
    .optional()
    .describe(
      'Choices to set, by the id of the topic: `opt_in` or `opt_out`. `null` goes back to the default of the topic. The others stay as they are.',
    ),
})

export const audienceMemberInput = z.object({
  id: dashboardId.describe('The id of the audience.'),
  contact: contactNamedBy,
})

const audiencesKnown = async (context: DashboardContext, ids: string[]): Promise<void> => {
  if (ids.length === 0) return
  const { workspaceId } = context.actor
  const held = await context.store.getMany(DASHBOARD_COLLECTIONS.AUDIENCES, workspaceId, ids)
  if (held.length < ids.length) throw refused(DASHBOARD_REFUSALS.AUDIENCE_MISSING)
}

const definitionsFor = (
  context: DashboardContext,
  properties: z.output<typeof contactUpdateInput>['properties'],
): Promise<DashboardContactPropertyRow[]> =>
  Object.keys(properties ?? {}).length === 0
    ? Promise.resolve([])
    : propertiesOf(context.store, context.actor.workspaceId)

const audienceOf = async (context: DashboardContext, id: string): Promise<DashboardAudienceRow> => {
  const audience = await context.store.get(
    DASHBOARD_COLLECTIONS.AUDIENCES,
    context.actor.workspaceId,
    id,
  )
  if (!audience) throw refused(DASHBOARD_REFUSALS.AUDIENCE_MISSING)
  return audience
}

const contactOf = async (
  context: DashboardContext,
  reference: string,
): Promise<DashboardContactRow> => {
  const row = await contactNamed(context.store, context.actor.workspaceId, reference)
  if (!row) throw notFound(DASHBOARD_OBJECTS.CONTACT, reference)
  return row
}

const signalOf = (
  name: DashboardSystemEvent,
  contact: DashboardContactRow,
  audienceId: string | null,
): DashboardSignal =>
  contactSignal(
    contact,
    name,
    audienceId,
    audienceId === null ? {} : { [DASHBOARD_AUDIENCE_DATA_KEY]: audienceId },
    0,
  )

const listenersAsked = ({
  store,
  actor,
}: DashboardContext): Promise<DashboardAutomationListener[]> =>
  begun(listenersIn(store, actor.workspaceId))

const signalsSent = (
  { store, ports, defer }: DashboardContext,
  listeners: Promise<DashboardAutomationListener[]>,
  signals: DashboardSignal[],
): Promise<void> => systemSignals(store, ports, signals, { listeners, defer })

export const listContacts = async (
  context: DashboardContext,
  input: z.output<typeof contactListInput>,
) => {
  const { audienceId } = input
  if (!audienceId) {
    return pageOf(
      context,
      DASHBOARD_COLLECTIONS.CONTACTS,
      input,
      { status: input.status },
      contactViewOf,
    )
  }
  const audience = begun(audienceOf(context, audienceId))
  const page = begun(
    pageOf(
      context,
      DASHBOARD_COLLECTIONS.MEMBERSHIPS,
      {
        ...input,
        after:
          input.after === undefined ? undefined : dashboardMembershipId(audienceId, input.after),
        before:
          input.before === undefined ? undefined : dashboardMembershipId(audienceId, input.before),
      },
      { audienceId, status: input.status },
      (membership) => membership.contactId,
    ),
  )
  await audience
  const members = await page
  const contacts = await context.store.getMany(
    DASHBOARD_COLLECTIONS.CONTACTS,
    context.actor.workspaceId,
    members.data,
  )
  const byId = new Map(contacts.map((contact) => [contact.id, contact]))
  return {
    ...members,
    data: members.data.flatMap((id) => {
      const contact = byId.get(id)
      return contact ? [contactViewOf(contact)] : []
    }),
  }
}

export const getContact = async (context: DashboardContext, input: z.output<typeof contactRef>) =>
  contactViewOf(await contactOf(context, input.id))

export const createContact = async (
  context: DashboardContext,
  input: z.output<typeof contactCreateInput>,
) => {
  const { store, ports } = context
  const { workspaceId } = context.actor
  const audienceIds = [...new Set(input.audienceIds)]
  const listeners = listenersAsked(context)
  const audiences = begun(audiencesKnown(context, audienceIds))
  const topics = begun(topicsKnown(store, workspaceId, Object.keys(input.topics)))
  const definitions = begun(definitionsFor(context, input.properties))
  const taken = begun(contactNamed(store, workspaceId, input.email))
  const room = begun(contactRoomOf(store, workspaceId))
  await audiences
  await topics
  const problem = propertyProblem(await definitions, input.properties)
  if (problem) throw invalidBecause(problem)
  if (await taken) throw refused(DASHBOARD_REFUSALS.CONTACT_TAKEN)
  const { left, limit } = await room
  if (!left) throw await limitRefusedNow(context, DASHBOARD_REFUSALS.CONTACT_LIMIT)
  const now = ports.now()
  const { row, full } = await placeContact(
    store,
    {
      id: await contactIdOf(workspaceId, input.email),
      workspaceId,
      createdAt: now,
      updatedAt: now,
      email: input.email,
      firstName: input.firstName,
      lastName: input.lastName,
      status: input.status,
      unsubscribedAt: input.status === DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED ? now : null,
      unsubscribeReason: null,
      properties: input.properties,
      audienceIds,
      topics: input.topics,
    },
    tellerOf(context),
    limit,
  )
  if (full) throw await limitRefusedNow(context, DASHBOARD_REFUSALS.CONTACT_LIMIT)
  if (!row) throw refused(DASHBOARD_REFUSALS.CONTACT_TAKEN)
  await signalsSent(context, listeners, [
    signalOf(DASHBOARD_SYSTEM_EVENTS.CONTACT_CREATED, row, null),
    ...row.audienceIds.map((id) => signalOf(DASHBOARD_SYSTEM_EVENTS.CONTACT_JOINED, row, id)),
  ])
  return contactViewOf(row)
}

export const updateContact = async (
  context: DashboardContext,
  input: z.output<typeof contactUpdateInput>,
) => {
  const chosen = Object.entries(input.topics ?? {}).flatMap(([id, choice]) =>
    choice === null ? [] : [id],
  )
  const listeners = listenersAsked(context)
  const topics = begun(topicsKnown(context.store, context.actor.workspaceId, chosen))
  const definitions = begun(definitionsFor(context, input.properties))
  const row = await contactOf(context, input.id)
  await topics
  if (input.properties) {
    const problem = propertyProblem(await definitions, input.properties)
    if (problem) throw invalidBecause(problem)
    if (!propertiesFit(row.properties ?? {}, input.properties)) {
      throw invalidBecause(DASHBOARD_PROPERTIES_MANY)
    }
  }
  const revision = await changeContact(
    context.store,
    context.ports.now(),
    row,
    {
      firstName: input.firstName,
      lastName: input.lastName,
      status: input.status,
      properties: input.properties,
      topics: input.topics,
    },
    tellerOf(context),
  )
  if (!revision) throw notFound(DASHBOARD_OBJECTS.CONTACT, input.id)
  await signalsSent(context, listeners, contactSignalsOf(revision.before, revision.after, 0))
  return contactViewOf(revision.after)
}

export const removeContact = async (
  context: DashboardContext,
  input: z.output<typeof contactRef>,
) => {
  const row = await contactOf(context, input.id)
  await dropContact(context.store, context.ports.now(), row, tellerOf(context))
  return removedOf(DASHBOARD_OBJECTS.CONTACT, row.id)
}

const memberOf = async (
  context: DashboardContext,
  input: z.output<typeof audienceMemberInput>,
): Promise<[DashboardAudienceRow, DashboardContactRow]> => {
  const contact = begun(contactOf(context, input.contact))
  return [await audienceOf(context, input.id), await contact]
}

export const joinAudienceAs = async (
  context: DashboardContext,
  input: z.output<typeof audienceMemberInput>,
) => {
  const listeners = listenersAsked(context)
  const [audience, contact] = await memberOf(context, input)
  if (contact.audienceIds.includes(audience.id)) return contactViewOf(contact)
  if (contact.audienceIds.length >= DASHBOARD_CONTACT_AUDIENCES_MAX) {
    throw invalidBecause(DASHBOARD_CONTACT_AUDIENCES_MESSAGE)
  }
  const saved = await joinAudience(
    context.store,
    context.ports.now(),
    contact,
    audience.id,
    tellerOf(context),
  )
  if (!saved) throw notFound(DASHBOARD_OBJECTS.CONTACT, input.contact)
  await signalsSent(context, listeners, [
    signalOf(DASHBOARD_SYSTEM_EVENTS.CONTACT_JOINED, saved, audience.id),
  ])
  return contactViewOf(saved)
}

export const leaveAudienceAs = async (
  context: DashboardContext,
  input: z.output<typeof audienceMemberInput>,
) => {
  const listeners = listenersAsked(context)
  const [audience, contact] = await memberOf(context, input)
  if (!contact.audienceIds.includes(audience.id)) return contactViewOf(contact)
  const saved = await leaveAudience(
    context.store,
    context.ports.now(),
    contact,
    audience.id,
    tellerOf(context),
  )
  if (!saved) throw notFound(DASHBOARD_OBJECTS.CONTACT, input.contact)
  await signalsSent(context, listeners, [
    signalOf(DASHBOARD_SYSTEM_EVENTS.CONTACT_LEFT, saved, audience.id),
  ])
  return contactViewOf(saved)
}

export const contactsCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.CONTACTS,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Add contact',
  description:
    'Adds one person to the workspace, subscribed unless you say otherwise, and to the audiences you name. An address that is already a contact is refused: add that contact to an audience instead. A new address is refused with `contact_limit` once the workspace holds every contact its plan allows.',
  ask: 'Add grace@example.com to the Newsletter audience.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.AUDIENCES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_CONTACTS },
  input: contactCreateInput,
  output: contactView,
  sample: { email: 'grace@example.com', firstName: 'Grace', audienceIds: ['aud_01'] },
  run: createContact,
})

export const contactsList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.CONTACTS,
  call: DASHBOARD_CALLS.LIST,
  title: 'List contacts',
  description:
    'The people of the workspace, or of one audience, newest first, by address, name and status.',
  ask: 'Who unsubscribed from the Newsletter audience?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.AUDIENCES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_CONTACTS },
  input: contactListInput,
  output: listOf(contactView),
  sample: { audienceId: 'aud_01', status: DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED },
  run: listContacts,
})

export const contactsGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.CONTACTS,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve contact',
  description:
    'One person, by id or by address, with their properties, the audiences they are in and what they chose for each topic.',
  ask: 'Which audiences is ada@example.com in?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.AUDIENCES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_CONTACT },
  input: contactRef,
  output: contactView,
  sample: { id: 'ada@example.com' },
  run: getContact,
})

export const contactsUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.CONTACTS,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update contact',
  description:
    'Changes the name, the properties or the topic choices of a contact, or subscribes and unsubscribes them. It holds in every audience they are in.',
  ask: 'Unsubscribe ada@example.com.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.AUDIENCES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_CONTACT },
  input: contactUpdateInput,
  output: contactView,
  asTool: {
    description:
      'Changes the name, the properties or the topic choices of one contact, or records that they unsubscribed or asked to be subscribed. It holds in every audience they are in.',
    fields: {
      status:
        '`unsubscribed` when the person said no, which stops broadcasts to them. `subscribed` when the person asked to get your mail again.',
      topics:
        'What the person chose, by the id of the topic: `opt_in` or `opt_out`. `null` goes back to the default of the topic. The others stay as they are.',
    },
  },
  sample: { id: 'ada@example.com', status: DASHBOARD_CONTACT_STATUSES.UNSUBSCRIBED },
  run: updateContact,
})

export const contactsRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.CONTACTS,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete contact',
  description: 'Removes a person from the workspace and from every audience, for good.',
  ask: 'Delete the contact linus@example.com.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.AUDIENCES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_CONTACT },
  input: contactRef,
  output: removedView,
  sample: { id: 'linus@example.com' },
  run: removeContact,
})

export const audiencesJoin = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUDIENCES,
  call: DASHBOARD_CALLS.JOIN,
  title: 'Add contact to audience',
  description:
    'Puts a contact of the workspace into an audience. A contact can be in 50 audiences at most, and one that is already in it stays as it is.',
  ask: 'Add ada@example.com to the Product updates audience.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.AUDIENCES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_AUDIENCE_CONTACT },
  input: audienceMemberInput,
  output: contactView,
  sample: { id: 'aud_02', contact: 'ada@example.com' },
  run: joinAudienceAs,
})

export const audiencesLeave = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUDIENCES,
  call: DASHBOARD_CALLS.LEAVE,
  title: 'Remove contact from audience',
  description:
    'Takes a contact out of one audience. The contact stays in the workspace and in their other audiences.',
  ask: 'Take ada@example.com out of the Newsletter audience.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.AUDIENCES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_AUDIENCE_CONTACT },
  input: audienceMemberInput,
  output: contactView,
  sample: { id: 'aud_01', contact: 'ada@example.com' },
  run: leaveAudienceAs,
})

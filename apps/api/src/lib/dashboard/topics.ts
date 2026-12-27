import { API_PATHS } from '#api/constants/api-paths'
import { DASHBOARD_NAME_MAX } from '#api/constants/dashboard'
import {
  DASHBOARD_TOPIC_CHOICES,
  DASHBOARD_TOPIC_DESCRIPTION_MAX,
  DASHBOARD_TOPIC_FIELD,
  DASHBOARD_TOPIC_VISIBILITIES,
  DASHBOARD_TOPICS_MAX,
} from '#api/constants/dashboard-people'
import {
  DASHBOARD_BROADCAST_STATUSES,
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_REFUSALS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import { flowIdOf } from '#api/lib/dashboard/automation-flow'
import { begun } from '#api/lib/dashboard/ask-once'
import { changedRow } from '#api/lib/dashboard/changed-row'
import { contactNamed } from '#api/lib/dashboard/contact-rows'
import { notFound, refused } from '#api/lib/dashboard/errors'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { pageOf, removedOf } from '#api/lib/dashboard/page'
import { topicTold } from '#api/lib/dashboard/people-hooks'
import { tellerOf } from '#api/lib/dashboard/teller'
import { topicChoiceOf, topicViewOf } from '#api/lib/dashboard/people-views'
import {
  byId,
  dashboardName,
  dashboardTime,
  listOf,
  pageInput,
  removedView,
} from '#api/lib/dashboard/schemas'
import type {
  DashboardContactRow,
  DashboardContext,
  DashboardStore,
} from '#api/types/interfaces/dashboard'
import type { DashboardTopicRow } from '#api/types/interfaces/dashboard-people'
import { z } from 'zod'

const topicDescription = z.string().trim().max(DASHBOARD_TOPIC_DESCRIPTION_MAX)

export const topicView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.TOPIC),
  id: z.string().describe('The id of the topic.'),
  name: z.string().describe('The name of the topic, as readers see it.'),
  description: z.string().describe('What the topic is about, as readers see it. Empty when not set.'),
  defaultSubscription: z
    .nativeEnum({ ...DASHBOARD_TOPIC_CHOICES })
    .describe(
      'What holds for a contact who never chose: `opt_in`, they get it, or `opt_out`, they do not.',
    ),
  visibility: z
    .nativeEnum({ ...DASHBOARD_TOPIC_VISIBILITIES })
    .describe(
      '`public` when every reader sees the topic on the page where they manage their mail, `private` when only those who made a choice on it, or opened the page from an email sent on it, do.',
    ),
  subscription: z
    .nativeEnum({ ...DASHBOARD_TOPIC_CHOICES })
    .nullable()
    .describe(
      'What the contact you listed the topics for chose, or the default of the topic when they never chose: `opt_in` or `opt_out`. A contact who unsubscribed gets mail on no topic, whatever this says. `null` when you named no contact.',
    ),
  createdAt: dashboardTime.describe('When the topic was made.'),
  updatedAt: dashboardTime.describe('When the topic last changed.'),
})

export const topicListInput = pageInput.extend({
  contact: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_NAME_MAX)
    .optional()
    .describe(
      'The id of a contact, or their address. Each topic then says in `subscription` what that contact chose, or its default.',
    ),
})

export const topicCreateInput = z.object({
  name: dashboardName.max(DASHBOARD_NAME_MAX).describe('A name for the topic, such as `Product news`.'),
  description: topicDescription
    .default('')
    .describe('A line about what the topic is, shown to readers.'),
  defaultSubscription: z
    .nativeEnum({ ...DASHBOARD_TOPIC_CHOICES })
    .default(DASHBOARD_TOPIC_CHOICES.OPT_IN)
    .describe(
      '`opt_in` when contacts get the topic unless they say no, `opt_out` when they only get it after they say yes. Without it, `opt_in`. It cannot be changed later.',
    ),
  visibility: z
    .nativeEnum({ ...DASHBOARD_TOPIC_VISIBILITIES })
    .default(DASHBOARD_TOPIC_VISIBILITIES.PUBLIC)
    .describe('`public` or `private`. Without it, `public`.'),
})

export const topicUpdateInput = byId.extend({
  name: dashboardName.optional().describe('A new name.'),
  description: topicDescription.optional().describe('A new description.'),
  visibility: z
    .nativeEnum({ ...DASHBOARD_TOPIC_VISIBILITIES })
    .optional()
    .describe('`public` or `private`.'),
})

export const topicsOf = (
  store: DashboardStore,
  workspaceId: string,
): Promise<DashboardTopicRow[]> =>
  store.rows(DASHBOARD_COLLECTIONS.TOPICS, {
    workspaceId,
    limit: DASHBOARD_TOPICS_MAX,
    offset: 0,
    oldestFirst: true,
  })

export const topicAllows = (topic: DashboardTopicRow | null, contact: DashboardContactRow): boolean =>
  topic !== null && topicChoiceOf(topic, contact) === DASHBOARD_TOPIC_CHOICES.OPT_IN

export const topicsKnown = async (
  store: DashboardStore,
  workspaceId: string,
  ids: readonly string[],
): Promise<void> => {
  if (ids.length === 0) return
  const held = await store.getMany(DASHBOARD_COLLECTIONS.TOPICS, workspaceId, [...ids])
  if (held.length < new Set(ids).size) throw refused(DASHBOARD_REFUSALS.TOPIC_MISSING)
}

const topicOf = async (context: DashboardContext, id: string): Promise<DashboardTopicRow> => {
  const row = await context.store.get(DASHBOARD_COLLECTIONS.TOPICS, context.actor.workspaceId, id)
  if (!row) throw notFound(DASHBOARD_OBJECTS.TOPIC, id)
  return row
}

export const listTopics = async (
  context: DashboardContext,
  input: z.output<typeof topicListInput>,
) => {
  const contact = input.contact
    ? await contactNamed(context.store, context.actor.workspaceId, input.contact)
    : null
  if (input.contact && !contact) throw notFound(DASHBOARD_OBJECTS.CONTACT, input.contact)
  return pageOf(context, DASHBOARD_COLLECTIONS.TOPICS, input, {}, (row) =>
    topicViewOf(row, contact),
  )
}

export const getTopic = async (context: DashboardContext, input: z.output<typeof byId>) =>
  topicViewOf(await topicOf(context, input.id))

export const createTopic = async (
  context: DashboardContext,
  input: z.output<typeof topicCreateInput>,
) => {
  const { store, ports } = context
  const { workspaceId } = context.actor
  const held = await store.list(DASHBOARD_COLLECTIONS.TOPICS, { workspaceId, limit: 1, offset: 0 })
  if (held.total >= DASHBOARD_TOPICS_MAX) throw refused(DASHBOARD_REFUSALS.TOPIC_LIMIT)
  const now = ports.now()
  const made = await store.put(DASHBOARD_COLLECTIONS.TOPICS, {
    id: ports.id(DASHBOARD_ID_PREFIXES.TOPIC),
    workspaceId,
    createdAt: now,
    updatedAt: now,
    name: input.name,
    description: input.description,
    defaultSubscription: input.defaultSubscription,
    visibility: input.visibility,
  })
  await topicTold(tellerOf(context), null, made)
  return topicViewOf(made)
}

export const updateTopic = async (
  context: DashboardContext,
  input: z.output<typeof topicUpdateInput>,
) => {
  const changed = await changedRow(context.store, DASHBOARD_COLLECTIONS.TOPICS, {
    read: () => topicOf(context, input.id),
    change: (row) => ({
      ...row,
      updatedAt: context.ports.now(),
      name: input.name ?? row.name,
      description: input.description ?? row.description,
      visibility: input.visibility ?? row.visibility,
    }),
  })
  if (!changed) throw notFound(DASHBOARD_OBJECTS.TOPIC, input.id)
  await topicTold(tellerOf(context), changed.before, changed.after)
  return topicViewOf(changed.after)
}

const namedByBroadcast = async (
  context: DashboardContext,
  topicId: string,
): Promise<boolean> => {
  const using = await context.store.rows(DASHBOARD_COLLECTIONS.BROADCASTS, {
    workspaceId: context.actor.workspaceId,
    filters: { [DASHBOARD_TOPIC_FIELD]: topicId },
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  return using.some((broadcast) => broadcast.status !== DASHBOARD_BROADCAST_STATUSES.SENT)
}

const namedByFlow = async (context: DashboardContext, topicId: string): Promise<boolean> => {
  const { store } = context
  const { workspaceId } = context.actor
  const automations = await store.rows(DASHBOARD_COLLECTIONS.AUTOMATIONS, {
    workspaceId,
    limit: Number.MAX_SAFE_INTEGER,
    offset: 0,
  })
  const ids = automations.flatMap((automation) =>
    [...new Set([0, automation.version])].map((version) => flowIdOf(automation.id, version)),
  )
  if (ids.length === 0) return false
  const flows = await store.getMany(DASHBOARD_COLLECTIONS.AUTOMATION_FLOWS, workspaceId, ids)
  return flows.some((flow) => flow.steps.some((step) => step.topicId === topicId))
}

const namedByHeldEmail = async (context: DashboardContext, topicId: string): Promise<boolean> => {
  const held = await context.store.held(
    DASHBOARD_COLLECTIONS.HELD_EMAILS,
    context.actor.workspaceId,
    DASHBOARD_TOPIC_FIELD,
    [topicId],
  )
  return held.length > 0
}

export const removeTopic = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const named = begun(
    Promise.all([
      namedByBroadcast(context, input.id),
      namedByHeldEmail(context, input.id),
      namedByFlow(context, input.id),
    ]),
  )
  const row = await topicOf(context, input.id)
  if ((await named).includes(true)) throw refused(DASHBOARD_REFUSALS.TOPIC_IN_USE)
  if (await context.store.remove(DASHBOARD_COLLECTIONS.TOPICS, row.workspaceId, row.id)) {
    await topicTold(tellerOf(context), row, null)
  }
  return removedOf(DASHBOARD_OBJECTS.TOPIC, row.id)
}

export const topicsCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TOPICS,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Create topic',
  description:
    'Makes a kind of mail readers can say yes or no to, such as product news. A broadcast, an email or the email of an automation that is sent on a topic only reaches the people who get that topic. A workspace takes 100 topics at most.',
  ask: 'Create a topic called Product news that people get unless they opt out.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.AUDIENCES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_TOPICS },
  input: topicCreateInput,
  output: topicView,
  sample: { name: 'Product news', description: 'What we shipped, once a month.' },
  run: createTopic,
})

export const topicsList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TOPICS,
  call: DASHBOARD_CALLS.LIST,
  title: 'List topics',
  description:
    'The topics of the workspace, newest first. Name a contact to see what that contact gets.',
  ask: 'Which topics can people choose from?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.AUDIENCES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_TOPICS },
  input: topicListInput,
  output: listOf(topicView),
  sample: {},
  run: listTopics,
})

export const topicsGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TOPICS,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve topic',
  description: 'One topic with what holds for a contact who never chose.',
  ask: 'Do people get the topic top_01 unless they opt out?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.AUDIENCES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_TOPIC },
  input: byId,
  output: topicView,
  sample: { id: 'top_01' },
  run: getTopic,
})

export const topicsUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TOPICS,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update topic',
  description:
    'Changes the name, the description or who sees a topic. What holds for a contact who never chose cannot be changed.',
  ask: 'Rename the topic top_01 to Changelog.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.AUDIENCES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_TOPIC },
  input: topicUpdateInput,
  output: topicView,
  sample: { id: 'top_01', name: 'Changelog' },
  run: updateTopic,
})

export const topicsRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.TOPICS,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete topic',
  description:
    'Deletes a topic. It is refused while something still sends on it: a broadcast that has not been sent, an email that waits for its time, or a step of an automation, in the copy you edit or the published one.',
  ask: 'Delete the topic top_01.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.AUDIENCES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_TOPIC },
  input: byId,
  output: removedView,
  sample: { id: 'top_01' },
  run: removeTopic,
})

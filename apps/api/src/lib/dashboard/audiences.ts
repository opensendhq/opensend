import {
  DASHBOARD_CALLS,
  DASHBOARD_COLLECTIONS,
  DASHBOARD_EFFECTS,
  DASHBOARD_HTTP_METHODS,
  DASHBOARD_ID_PREFIXES,
  DASHBOARD_NAMESPACES,
  DASHBOARD_OBJECTS,
  DASHBOARD_SCOPES,
} from '#api/constants/dashboard-sets'
import {
  byId,
  dashboardName,
  dashboardTime,
  listOf,
  pageInput,
  removedView,
  windowInput,
} from '#api/lib/dashboard/schemas'
import type { DashboardAudienceRow, DashboardContext } from '#api/types/interfaces/dashboard'
import { isoOf, pageOf, removedOf } from '#api/lib/dashboard/page'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { contactNamed, emptyAudience } from '#api/lib/dashboard/contact-rows'
import { DASHBOARD_NAME_MAX } from '#api/constants/dashboard'
import { notFound } from '#api/lib/dashboard/errors'
import { API_PATHS } from '#api/constants/api-paths'
import { z } from 'zod'

export const audienceView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.AUDIENCE),
  id: z.string().describe('The id of the audience.'),
  name: z.string().describe('The name of the audience.'),
  contacts: z.number().int().nonnegative().describe('How many contacts are in it.'),
  subscribed: z.number().int().nonnegative().describe('How many of them are subscribed.'),
  unsubscribed: z.number().int().nonnegative().describe('How many of them have unsubscribed.'),
  createdAt: dashboardTime.describe('When the audience was made.'),
})

export const audienceListInput = pageInput.merge(windowInput).extend({
  contact: z
    .string()
    .trim()
    .min(1)
    .max(DASHBOARD_NAME_MAX)
    .optional()
    .describe('Only the audiences this contact is in, by the id of the contact or their address.'),
})

export const audienceCreateInput = z.object({
  name: dashboardName.describe('A name for the audience, such as `Newsletter`.'),
})

export const audienceUpdateInput = byId.extend({
  name: dashboardName.describe('The new name of the audience.'),
})

export const audienceViewOf = (row: DashboardAudienceRow): z.input<typeof audienceView> => ({
  object: DASHBOARD_OBJECTS.AUDIENCE,
  id: row.id,
  name: row.name,
  contacts: row.contacts,
  subscribed: row.subscribed,
  unsubscribed: row.unsubscribed,
  createdAt: isoOf(row.createdAt),
})

export const listAudiences = async (
  context: DashboardContext,
  input: z.output<typeof audienceListInput>,
) => {
  if (!input.contact) {
    return pageOf(context, DASHBOARD_COLLECTIONS.AUDIENCES, input, {}, audienceViewOf)
  }
  const { workspaceId } = context.actor
  const contact = await contactNamed(context.store, workspaceId, input.contact)
  if (!contact) throw notFound(DASHBOARD_OBJECTS.CONTACT, input.contact)
  const held = await context.store.getMany(
    DASHBOARD_COLLECTIONS.AUDIENCES,
    workspaceId,
    contact.audienceIds,
  )
  const byId = new Map(held.map((audience) => [audience.id, audience]))
  const joined = contact.audienceIds.flatMap((id) => byId.get(id) ?? [])
  const shown = joined.slice(input.offset, input.offset + input.limit)
  return {
    object: DASHBOARD_OBJECTS.LIST,
    data: shown.map(audienceViewOf),
    total: joined.length,
    hasMore: input.offset + shown.length < joined.length,
  }
}

export const createAudience = async (
  context: DashboardContext,
  input: z.output<typeof audienceCreateInput>,
) => {
  const now = context.ports.now()
  return audienceViewOf(
    await context.store.put(DASHBOARD_COLLECTIONS.AUDIENCES, {
      id: context.ports.id(DASHBOARD_ID_PREFIXES.AUDIENCE),
      workspaceId: context.actor.workspaceId,
      createdAt: now,
      updatedAt: now,
      name: input.name,
      contacts: 0,
      subscribed: 0,
      unsubscribed: 0,
    }),
  )
}

export const getAudience = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await context.store.get(
    DASHBOARD_COLLECTIONS.AUDIENCES,
    context.actor.workspaceId,
    input.id,
  )
  if (!row) throw notFound(DASHBOARD_OBJECTS.AUDIENCE, input.id)
  return audienceViewOf(row)
}

export const removeAudience = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const { workspaceId } = context.actor
  const removed = await context.store.remove(DASHBOARD_COLLECTIONS.AUDIENCES, workspaceId, input.id)
  if (!removed) throw notFound(DASHBOARD_OBJECTS.AUDIENCE, input.id)
  await emptyAudience(context.store, context.ports.now(), workspaceId, input.id)
  return removedOf(DASHBOARD_OBJECTS.AUDIENCE, input.id)
}

export const updateAudience = async (
  context: DashboardContext,
  input: z.output<typeof audienceUpdateInput>,
) => {
  const { workspaceId } = context.actor
  const row = await context.store.get(DASHBOARD_COLLECTIONS.AUDIENCES, workspaceId, input.id)
  if (!row) throw notFound(DASHBOARD_OBJECTS.AUDIENCE, input.id)
  await context.store.adjust(DASHBOARD_COLLECTIONS.AUDIENCES, workspaceId, row.id, {
    at: context.ports.now(),
    set: { name: input.name },
  })
  const saved = await context.store.get(DASHBOARD_COLLECTIONS.AUDIENCES, workspaceId, row.id)
  return audienceViewOf(saved ?? { ...row, name: input.name })
}

export const audiencesCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUDIENCES,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Create audience',
  description: 'Creates an empty audience that contacts can join and broadcasts can be sent to.',
  ask: 'Create an audience called Beta testers.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.AUDIENCES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_AUDIENCES },
  input: audienceCreateInput,
  output: audienceView,
  sample: { name: 'Beta testers' },
  run: createAudience,
})

export const audiencesList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUDIENCES,
  call: DASHBOARD_CALLS.LIST,
  title: 'List audiences',
  description: 'The audiences of the workspace with how many contacts each holds.',
  ask: 'How many people are subscribed to each audience?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.AUDIENCES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_AUDIENCES },
  input: audienceListInput,
  output: listOf(audienceView),
  sample: {},
  run: listAudiences,
})

export const audiencesRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUDIENCES,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete audience',
  description:
    'Deletes an audience. Its contacts stay in the workspace and in their other audiences.',
  ask: 'Delete the audience aud_03.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.AUDIENCES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_AUDIENCE },
  input: byId,
  output: removedView,
  sample: { id: 'aud_03' },
  run: removeAudience,
})

export const audiencesUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUDIENCES,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Rename audience',
  description: 'Gives an audience another name. Its contacts and its broadcasts stay as they are.',
  ask: 'Rename the audience aud_03 to Early access.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.AUDIENCES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_AUDIENCE },
  input: audienceUpdateInput,
  output: audienceView,
  sample: { id: 'aud_03', name: 'Early access' },
  run: updateAudience,
})

export const audiencesGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.AUDIENCES,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve audience',
  description: 'One audience with how many contacts it holds.',
  ask: 'How many people are in aud_01?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.AUDIENCES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_AUDIENCE },
  input: byId,
  output: audienceView,
  sample: { id: 'aud_01' },
  run: getAudience,
})

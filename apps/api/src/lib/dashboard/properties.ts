import { API_PATHS } from '#api/constants/api-paths'
import {
  DASHBOARD_PROPERTY_KEY,
  DASHBOARD_PROPERTY_VALUE_MAX,
} from '#api/constants/dashboard-automations'
import {
  DASHBOARD_BOOLEAN_WORDS,
  DASHBOARD_NUMBER_TEXT,
  DASHBOARD_PROPERTIES_MAX,
  DASHBOARD_PROPERTY_NAME_MAX,
  DASHBOARD_PROPERTY_SHAPES,
  DASHBOARD_PROPERTY_TYPES,
  dashboardFallbackProblem,
  dashboardPropertyId,
  dashboardPropertyProblem,
} from '#api/constants/dashboard-people'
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
import { changedRow } from '#api/lib/dashboard/changed-row'
import { invalidBecause, notFound, refused } from '#api/lib/dashboard/errors'
import { defineDashboardMethod } from '#api/lib/dashboard/method'
import { isoOf, pageOf, removedOf } from '#api/lib/dashboard/page'
import {
  byId,
  dashboardTime,
  listOf,
  pageInput,
  removedView,
} from '#api/lib/dashboard/schemas'
import type { DashboardContext, DashboardStore } from '#api/types/interfaces/dashboard'
import type {
  DashboardContactPropertyRow,
  DashboardPropertiesFit,
} from '#api/types/interfaces/dashboard-people'
import type { DashboardPropertyType } from '#api/types/types/dashboard-people'
import { z } from 'zod'

const propertyValue = z.union([z.string().max(DASHBOARD_PROPERTY_VALUE_MAX), z.number(), z.boolean()])

export const propertyView = z.object({
  object: z.literal(DASHBOARD_OBJECTS.CONTACT_PROPERTY),
  id: z.string().describe('The id of the property.'),
  key: z.string().describe('The name contacts hold a value under, and the name of its `{{slot}}`.'),
  type: z
    .nativeEnum({ ...DASHBOARD_PROPERTY_TYPES })
    .describe('What its values are: `string`, `number` or `boolean`.'),
  fallback: propertyValue
    .nullable()
    .describe('What fills its slot for a contact with no value, or `null`.'),
  createdAt: dashboardTime.describe('When the property was made.'),
})

export const propertyCreateInput = z.object({
  key: z
    .string()
    .trim()
    .regex(DASHBOARD_PROPERTY_KEY)
    .max(DASHBOARD_PROPERTY_NAME_MAX)
    .describe('The name of the property, such as `plan`: letters, digits and underscores, not starting with a digit.'),
  type: z
    .nativeEnum({ ...DASHBOARD_PROPERTY_TYPES })
    .default(DASHBOARD_PROPERTY_TYPES.STRING)
    .describe('What its values are: `string`, `number` or `boolean`. Without it, `string`.'),
  fallback: propertyValue
    .nullable()
    .default(null)
    .describe('What fills `{{key}}` for a contact with no value, of the same type as the property. Without it, nothing.'),
})

export const propertyUpdateInput = byId.extend({
  fallback: propertyValue.nullable().describe('The new fallback, of the same type as the property, or `null` for none.'),
})

export const propertyViewOf = (row: DashboardContactPropertyRow): z.input<typeof propertyView> => ({
  object: DASHBOARD_OBJECTS.CONTACT_PROPERTY,
  id: row.id,
  key: row.key,
  type: row.type,
  fallback: row.fallback,
  createdAt: isoOf(row.createdAt),
})

const fits = (type: DashboardPropertyType, value: unknown): boolean =>
  typeof value === DASHBOARD_PROPERTY_SHAPES[type]

export const propertiesOf = async (
  store: DashboardStore,
  workspaceId: string,
): Promise<DashboardContactPropertyRow[]> =>
  (
    await store.list(DASHBOARD_COLLECTIONS.CONTACT_PROPERTIES, {
      workspaceId,
      limit: DASHBOARD_PROPERTIES_MAX,
      offset: 0,
      oldestFirst: true,
    })
  ).rows

export const propertyProblem = (
  definitions: readonly DashboardContactPropertyRow[],
  values: Record<string, string | number | boolean | null>,
): string | null => {
  for (const definition of definitions) {
    const value = values[definition.key]
    if (value === undefined || value === null) continue
    if (!fits(definition.type, value)) return dashboardPropertyProblem(definition.key, definition.type)
  }
  return null
}

const read = (type: DashboardPropertyType, value: string | number | boolean): unknown => {
  if (typeof value !== 'string' || type === DASHBOARD_PROPERTY_TYPES.STRING) return value
  if (type === DASHBOARD_PROPERTY_TYPES.NUMBER) {
    return DASHBOARD_NUMBER_TEXT.test(value.trim()) ? Number(value) : value
  }
  return DASHBOARD_BOOLEAN_WORDS[value.trim().toLowerCase()] ?? value
}

export const propertiesFitted = (
  definitions: readonly DashboardContactPropertyRow[],
  values: Record<string, string | number | boolean | null>,
): DashboardPropertiesFit => {
  const types = new Map(definitions.map((definition) => [definition.key, definition.type]))
  const fitted = Object.fromEntries(
    Object.entries(values).map(([key, value]) => {
      const type = types.get(key)
      return [key, type && value !== null ? (read(type, value) as string | number | boolean) : value]
    }),
  )
  return { values: fitted, problem: propertyProblem(definitions, fitted) }
}

export const propertyFallbacks = (
  definitions: readonly DashboardContactPropertyRow[],
): Record<string, string> =>
  Object.fromEntries(
    definitions.flatMap((definition) =>
      definition.fallback === null ? [] : [[definition.key, String(definition.fallback)]],
    ),
  )

const propertyOf = async (
  context: DashboardContext,
  id: string,
): Promise<DashboardContactPropertyRow> => {
  const row = await context.store.get(
    DASHBOARD_COLLECTIONS.CONTACT_PROPERTIES,
    context.actor.workspaceId,
    id,
  )
  if (!row) throw notFound(DASHBOARD_OBJECTS.CONTACT_PROPERTY, id)
  return row
}

export const listProperties = (
  context: DashboardContext,
  input: z.output<typeof pageInput>,
) => pageOf(context, DASHBOARD_COLLECTIONS.CONTACT_PROPERTIES, input, {}, propertyViewOf)

export const getProperty = async (context: DashboardContext, input: z.output<typeof byId>) =>
  propertyViewOf(await propertyOf(context, input.id))

export const createProperty = async (
  context: DashboardContext,
  input: z.output<typeof propertyCreateInput>,
) => {
  const { store, ports } = context
  const { workspaceId } = context.actor
  if (input.fallback !== null && !fits(input.type, input.fallback)) {
    throw invalidBecause(dashboardFallbackProblem(input.type))
  }
  const held = await propertiesOf(store, workspaceId)
  if (held.some((definition) => definition.key === input.key)) {
    throw refused(DASHBOARD_REFUSALS.PROPERTY_TAKEN)
  }
  if (held.length >= DASHBOARD_PROPERTIES_MAX) throw refused(DASHBOARD_REFUSALS.PROPERTY_LIMIT)
  const now = ports.now()
  const row: DashboardContactPropertyRow = {
    id: dashboardPropertyId(input.key),
    workspaceId,
    createdAt: now,
    updatedAt: now,
    key: input.key,
    type: input.type,
    fallback: input.fallback,
  }
  if (!(await store.insert(DASHBOARD_COLLECTIONS.CONTACT_PROPERTIES, row))) {
    throw refused(DASHBOARD_REFUSALS.PROPERTY_TAKEN)
  }
  return propertyViewOf(row)
}

export const updateProperty = async (
  context: DashboardContext,
  input: z.output<typeof propertyUpdateInput>,
) => {
  const changed = await changedRow(context.store, DASHBOARD_COLLECTIONS.CONTACT_PROPERTIES, {
    read: () => propertyOf(context, input.id),
    change: (row) => {
      if (input.fallback !== null && !fits(row.type, input.fallback)) {
        throw invalidBecause(dashboardFallbackProblem(row.type))
      }
      return { ...row, updatedAt: context.ports.now(), fallback: input.fallback }
    },
  })
  if (!changed) throw notFound(DASHBOARD_OBJECTS.CONTACT_PROPERTY, input.id)
  return propertyViewOf(changed.after)
}

export const removeProperty = async (context: DashboardContext, input: z.output<typeof byId>) => {
  const row = await propertyOf(context, input.id)
  await context.store.remove(DASHBOARD_COLLECTIONS.CONTACT_PROPERTIES, row.workspaceId, row.id)
  return removedOf(DASHBOARD_OBJECTS.CONTACT_PROPERTY, row.id)
}

export const contactPropertiesCreate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.CONTACT_PROPERTIES,
  call: DASHBOARD_CALLS.CREATE,
  title: 'Create contact property',
  description:
    'Names a value every contact can hold, with its type and what to use when a contact has none. From then on a value of another type is refused, and broadcasts and automations fill `{{key}}` with the value or the fallback. A workspace takes 100 properties at most.',
  ask: 'Add a contact property called company with the fallback your company.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.AUDIENCES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.POST, path: API_PATHS.DASHBOARD_CONTACT_PROPERTIES },
  input: propertyCreateInput,
  output: propertyView,
  sample: { key: 'company', type: DASHBOARD_PROPERTY_TYPES.STRING, fallback: 'your company' },
  run: createProperty,
})

export const contactPropertiesList = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.CONTACT_PROPERTIES,
  call: DASHBOARD_CALLS.LIST,
  title: 'List contact properties',
  description: 'The properties of the workspace, newest first, with their types and fallbacks.',
  ask: 'Which contact properties do we have?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.AUDIENCES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_CONTACT_PROPERTIES },
  input: pageInput,
  output: listOf(propertyView),
  sample: {},
  run: listProperties,
})

export const contactPropertiesGet = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.CONTACT_PROPERTIES,
  call: DASHBOARD_CALLS.GET,
  title: 'Retrieve contact property',
  description: 'One property with its type and its fallback.',
  ask: 'What is the fallback of the property plan?',
  effect: DASHBOARD_EFFECTS.READ,
  scope: DASHBOARD_SCOPES.AUDIENCES_READ,
  http: { method: DASHBOARD_HTTP_METHODS.GET, path: API_PATHS.DASHBOARD_CONTACT_PROPERTY },
  input: byId,
  output: propertyView,
  sample: { id: 'prop_plan' },
  run: getProperty,
})

export const contactPropertiesUpdate = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.CONTACT_PROPERTIES,
  call: DASHBOARD_CALLS.UPDATE,
  title: 'Update contact property',
  description: 'Changes the fallback of a property. Its key and its type stay as they are.',
  ask: 'Set the fallback of the property plan to trial.',
  effect: DASHBOARD_EFFECTS.WRITE,
  scope: DASHBOARD_SCOPES.AUDIENCES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.PATCH, path: API_PATHS.DASHBOARD_CONTACT_PROPERTY },
  input: propertyUpdateInput,
  output: propertyView,
  sample: { id: 'prop_plan', fallback: 'trial' },
  run: updateProperty,
})

export const contactPropertiesRemove = defineDashboardMethod({
  namespace: DASHBOARD_NAMESPACES.CONTACT_PROPERTIES,
  call: DASHBOARD_CALLS.REMOVE,
  title: 'Delete contact property',
  description:
    'Deletes a property. The values contacts hold under its key stay on them, with no type and no fallback.',
  ask: 'Delete the contact property plan.',
  effect: DASHBOARD_EFFECTS.DESTROY,
  scope: DASHBOARD_SCOPES.AUDIENCES_WRITE,
  http: { method: DASHBOARD_HTTP_METHODS.DELETE, path: API_PATHS.DASHBOARD_CONTACT_PROPERTY },
  input: byId,
  output: removedView,
  sample: { id: 'prop_plan' },
  run: removeProperty,
})

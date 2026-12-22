import { DASHBOARD_JSON_SCHEMA_DIALECT_KEY } from '#api/constants/dashboard'
import {
  DASHBOARD_JSON_SCHEMA_BRIEF_KEYS,
  DASHBOARD_JSON_SCHEMA_MAPS,
  DASHBOARD_JSON_SCHEMA_PLAIN_KEYS,
  DASHBOARD_TOOL_BRIEF_SEPARATOR,
} from '#api/constants/dashboard-json-schema'
import { methodSchemaOf } from '#api/lib/dashboard/catalog'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type { DashboardJsonSchema } from '#api/types/interfaces/dashboard-surfaces'

const isSchema = (value: unknown): value is DashboardJsonSchema =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const membersOf = (schema: DashboardJsonSchema): DashboardJsonSchema[] =>
  Array.isArray(schema.anyOf) ? schema.anyOf.filter(isSchema) : []

const isPlain = (schema: DashboardJsonSchema): boolean =>
  typeof schema.type === 'string' &&
  Object.keys(schema).every((key) => DASHBOARD_JSON_SCHEMA_PLAIN_KEYS.includes(key))

const typesOf = (schema: DashboardJsonSchema): string[] =>
  schema.type === undefined ? membersOf(schema).flatMap(typesOf) : [schema.type].flat()

const joined = (schema: DashboardJsonSchema): DashboardJsonSchema => {
  const members = membersOf(schema)
  const types = members.flatMap(typesOf)
  if (members.length === 0 || !members.every(isPlain) || new Set(types).size < types.length) {
    return schema
  }
  const { anyOf: _members, ...rest } = schema
  return { ...Object.assign({}, ...members), ...rest, type: types }
}

const flattened = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(flattened)
  if (!isSchema(value)) return value
  return joined(
    Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [
        key,
        DASHBOARD_JSON_SCHEMA_MAPS.includes(key) && isSchema(entry)
          ? Object.fromEntries(
              Object.entries(entry).map(([name, inner]) => [name, flattened(inner)]),
            )
          : flattened(entry),
      ]),
    ),
  )
}

const briefOf = (schema: DashboardJsonSchema, shape: string): DashboardJsonSchema => {
  const types = [...new Set(typesOf(schema))]
  return {
    description: [schema.description, shape].filter(Boolean).join(' '),
    type: types.length === 1 ? types[0] : types,
    ...(isSchema(schema.items) ? { items: { type: schema.items.type } } : {}),
    ...Object.fromEntries(
      Object.entries(schema).filter(([key]) => DASHBOARD_JSON_SCHEMA_BRIEF_KEYS.includes(key)),
    ),
  }
}

const shortened = (
  schema: DashboardJsonSchema,
  path: string[],
  shape: string,
): DashboardJsonSchema => {
  const [field = '', ...rest] = path
  const found = schema.properties?.[field]
  if (found) {
    const next = rest.length === 0 ? briefOf(found, shape) : shortened(found, rest, shape)
    return { ...schema, properties: { ...schema.properties, [field]: next } }
  }
  if (isSchema(schema.items)) return { ...schema, items: shortened(schema.items, path, shape) }
  if (!Array.isArray(schema.anyOf)) return schema
  return { ...schema, anyOf: membersOf(schema).map((member) => shortened(member, path, shape)) }
}

export const toolFieldsOf = (method: DashboardMethod): Record<string, DashboardJsonSchema> => {
  const hidden = method.asTool?.hidden ?? []
  return Object.fromEntries(
    Object.entries(methodSchemaOf(method.input).properties ?? {}).filter(
      ([name]) => !hidden.includes(name),
    ),
  )
}

export const toolSchemaOf = (method: DashboardMethod): DashboardJsonSchema => {
  const whole: DashboardJsonSchema = Object.fromEntries(
    Object.entries({
      type: 'object',
      ...methodSchemaOf(method.input),
      properties: toolFieldsOf(method),
    }).filter(([key]) => key !== DASHBOARD_JSON_SCHEMA_DIALECT_KEY),
  )
  const brief = Object.entries(method.asTool?.brief ?? {}).reduce(
    (schema, [path, shape]) =>
      shortened(schema, path.split(DASHBOARD_TOOL_BRIEF_SEPARATOR), shape),
    whole,
  )
  return flattened(brief) as DashboardJsonSchema
}

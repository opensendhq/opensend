import { DASHBOARD_JSON_SCHEMA_DIALECT_KEY } from '#api/constants/dashboard'
import {
  DASHBOARD_JSON_SCHEMA_BRIEF_KEYS,
  DASHBOARD_JSON_SCHEMA_CONTROL_CLASS,
  DASHBOARD_JSON_SCHEMA_CONTROL_RANGES,
  DASHBOARD_JSON_SCHEMA_MAPS,
  DASHBOARD_JSON_SCHEMA_PLAIN_KEYS,
  DASHBOARD_TOOL_BRIEF_SEPARATOR,
} from '#api/constants/dashboard-json-schema'
import {
  DASHBOARD_SURFACE_TEXT_RULES,
  DASHBOARD_TOOL_ID_FIELDS,
  DASHBOARD_TOOL_SHORT_TEXT,
} from '#api/constants/dashboard-surfaces'
import { methodSchemaOf } from '#api/lib/dashboard/catalog'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type {
  DashboardJsonSchema,
  DashboardToolWithheld,
} from '#api/types/interfaces/dashboard-surfaces'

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

const readByAnyChecker = (pattern: string): string =>
  pattern.replaceAll(DASHBOARD_JSON_SCHEMA_CONTROL_CLASS, DASHBOARD_JSON_SCHEMA_CONTROL_RANGES)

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
          : key === DASHBOARD_SURFACE_TEXT_RULES.PATTERN && typeof entry === 'string'
            ? readByAnyChecker(entry)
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

const changedAt = (
  schema: DashboardJsonSchema,
  path: string[],
  change: (field: DashboardJsonSchema) => DashboardJsonSchema | null,
): DashboardJsonSchema => {
  const [field = '', ...rest] = path
  const found = schema.properties?.[field]
  if (found) {
    const next = rest.length === 0 ? change(found) : changedAt(found, rest, change)
    const { [field]: _found, ...others } = schema.properties ?? {}
    return { ...schema, properties: next ? { ...schema.properties, [field]: next } : others }
  }
  if (isSchema(schema.items)) return { ...schema, items: changedAt(schema.items, path, change) }
  if (!Array.isArray(schema.anyOf)) return schema
  return { ...schema, anyOf: membersOf(schema).map((member) => changedAt(member, path, change)) }
}

const without = (
  field: DashboardJsonSchema,
  { value }: DashboardToolWithheld,
): DashboardJsonSchema | null =>
  Array.isArray(field.enum) ? { ...field, enum: field.enum.filter((entry) => entry !== value) } : null

const leanField = (name: string, field: DashboardJsonSchema): DashboardJsonSchema => {
  const { minLength: _shortest, maxLength: _longest, ...plain } = field
  const description = DASHBOARD_TOOL_SHORT_TEXT[field.description ?? '']
  return {
    ...(DASHBOARD_TOOL_ID_FIELDS.test(name) ? plain : field),
    ...(description ? { description } : {}),
  }
}

const lean = (schema: DashboardJsonSchema): DashboardJsonSchema => ({
  ...schema,
  properties: Object.fromEntries(
    Object.entries(schema.properties ?? {}).map(([name, field]) => [name, leanField(name, field)]),
  ),
})

const holds = (input: unknown, path: string[], value: string | boolean): boolean => {
  if (Array.isArray(input)) return input.some((entry) => holds(entry, path, value))
  const [field, ...rest] = path
  if (field === undefined) return input === value
  return isSchema(input) && holds(input[field], rest, value)
}

const pathOf = (path: string): string[] => path.split(DASHBOARD_TOOL_BRIEF_SEPARATOR)

export const withheldFrom = (method: DashboardMethod, input: unknown): string | null =>
  method.asTool?.withheld?.find(({ path, value }) => holds(input, pathOf(path), value))?.why ?? null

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
  const allowed = (method.asTool?.withheld ?? []).reduce(
    (schema, entry) => changedAt(schema, pathOf(entry.path), (field) => without(field, entry)),
    whole,
  )
  const reworded = Object.entries(method.asTool?.fields ?? {}).reduce(
    (schema, [path, description]) =>
      changedAt(schema, pathOf(path), (field) => ({ ...field, description })),
    allowed,
  )
  const brief = Object.entries(method.asTool?.brief ?? {}).reduce(
    (schema, [path, shape]) => changedAt(schema, pathOf(path), (field) => briefOf(field, shape)),
    reworded,
  )
  return flattened(lean(brief)) as DashboardJsonSchema
}

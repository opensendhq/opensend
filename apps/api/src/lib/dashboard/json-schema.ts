import {
  DASHBOARD_JSON_SCHEMA_CONVERT,
  DASHBOARD_JSON_SCHEMA_FORMATS,
  DASHBOARD_JSON_SCHEMA_KEEP,
  DASHBOARD_JSON_SCHEMA_LITERAL_TYPES,
  DASHBOARD_JSON_SCHEMA_MAPS,
  DASHBOARD_JSON_SCHEMA_PRIMITIVES,
  DASHBOARD_JSON_SCHEMA_REGEX,
  DASHBOARD_JSON_SCHEMA_SAFE_MAX,
  DASHBOARD_JSON_SCHEMA_SAFE_MIN,
  DASHBOARD_JSON_SCHEMA_STRING,
} from '#api/constants/dashboard-json-schema'
import type { DashboardJsonSchema } from '#api/types/interfaces/dashboard-surfaces'
import type {
  DashboardJsonSchemaCheck,
  DashboardJsonSchemaContext,
  DashboardJsonSchemaDef,
  DashboardJsonSchemaNode,
} from '#api/types/types/dashboard-json-schema'
import { z } from 'zod'

const isSchema = (value: unknown): value is DashboardJsonSchema =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const defOf = (schema: unknown): DashboardJsonSchemaDef => (schema as DashboardJsonSchemaNode)._zod.def

const checksOf = (def: DashboardJsonSchemaDef): DashboardJsonSchemaCheck[] =>
  (def.checks ?? []).map((check) => defOf(check) as DashboardJsonSchemaCheck)

const plainPrimitive = (schema: unknown): string | null => {
  const def = defOf(schema)
  const type = DASHBOARD_JSON_SCHEMA_PRIMITIVES[def.type]
  return type && checksOf(def).length === 0 ? type : null
}

const literalType = (value: unknown): string | null =>
  DASHBOARD_JSON_SCHEMA_LITERAL_TYPES[value === null ? 'null' : typeof value] ?? null

const squashed = (types: string[]): string | string[] => {
  const unique = [...new Set(types)]
  return unique.length === 1 ? (unique[0] ?? '') : unique
}

const keptAsAnyOf = (json: DashboardJsonSchema): void => {
  if (Array.isArray(json.anyOf)) json[DASHBOARD_JSON_SCHEMA_KEEP] = true
}

const nullableAsType = (def: DashboardJsonSchemaDef, json: DashboardJsonSchema): void => {
  const inner = plainPrimitive(def.innerType)
  if (!inner) {
    keptAsAnyOf(json)
    return
  }
  delete json.anyOf
  json.type = [inner, 'null']
}

const described = (schema: unknown): boolean =>
  Boolean(z.globalRegistry.get(schema as z.ZodType)?.description)

const unionAsType = (def: DashboardJsonSchemaDef, json: DashboardJsonSchema): void => {
  const options = def.options ?? []
  if (options.length === 0) return
  const primitives = options.map(plainPrimitive)
  if (primitives.every((type) => type !== null)) {
    delete json.anyOf
    json.type = squashed(primitives as string[])
    return
  }
  const defs = options.map(defOf)
  const single = defs.every(
    (entry, index) =>
      entry.type === 'literal' && (entry.values ?? []).length === 1 && !described(options[index]),
  )
  const values = defs.flatMap((entry) => entry.values ?? [])
  const types = values.map(literalType)
  if (single && types.every((type) => type !== null)) {
    delete json.anyOf
    json.type = squashed(types as string[])
    json.enum = [...new Set(values)]
    return
  }
  if (defs.every((entry) => entry.type === 'enum')) {
    delete json.anyOf
    json.type = DASHBOARD_JSON_SCHEMA_STRING
    json.enum = [...new Set(defs.flatMap((entry) => Object.values(entry.entries ?? {})))]
    return
  }
  keptAsAnyOf(json)
}

const stringFormats = (def: DashboardJsonSchemaDef, json: DashboardJsonSchema): void => {
  const formats = checksOf(def).filter((check) => typeof check.format === 'string')
  const named = formats
    .map((check) => DASHBOARD_JSON_SCHEMA_FORMATS[check.format ?? ''])
    .find((format) => format !== undefined)
  const custom = formats.find((check) => check.format === DASHBOARD_JSON_SCHEMA_REGEX)
  delete json.format
  delete json.pattern
  if (named) json.format = named
  if (custom?.pattern) json.pattern = custom.pattern.source
}

const override = ({ zodSchema, jsonSchema }: DashboardJsonSchemaContext): void => {
  const def = defOf(zodSchema)
  const json = jsonSchema as DashboardJsonSchema
  if (def.type === 'nullable') nullableAsType(def, json)
  if (def.type === 'union') unionAsType(def, json)
  if (def.type === 'string') stringFormats(def, json)
}

const restored = (json: DashboardJsonSchema): DashboardJsonSchema => {
  const { [DASHBOARD_JSON_SCHEMA_KEEP]: kept, type, ...rest } = json
  if (!kept || json.anyOf !== undefined || type === undefined) {
    const { [DASHBOARD_JSON_SCHEMA_KEEP]: _kept, ...plain } = json
    return plain
  }
  return { ...rest, anyOf: (Array.isArray(type) ? type : [type]).map((member) => ({ type: member })) }
}

const normalized = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(normalized)
  if (!isSchema(value)) return value
  const node: DashboardJsonSchema = {}
  for (const [key, entry] of Object.entries(restored(value))) {
    node[key] =
      DASHBOARD_JSON_SCHEMA_MAPS.includes(key) && isSchema(entry)
        ? Object.fromEntries(Object.entries(entry).map(([name, inner]) => [name, normalized(inner)]))
        : normalized(entry)
  }
  const types = Array.isArray(node.type) ? node.type : [node.type]
  if (types.includes('integer')) {
    if (node.minimum === DASHBOARD_JSON_SCHEMA_SAFE_MIN) delete node.minimum
    if (node.maximum === DASHBOARD_JSON_SCHEMA_SAFE_MAX) delete node.maximum
  }
  if (isSchema(node.propertyNames)) {
    const { type, ...names } = node.propertyNames
    if (type === DASHBOARD_JSON_SCHEMA_STRING) {
      if (Object.keys(names).length > 0) node.propertyNames = names
      else delete node.propertyNames
    }
  }
  if (isSchema(node.properties) && node.additionalProperties === undefined) {
    node.additionalProperties = false
  }
  return node
}

export const dashboardJsonSchema = (schema: z.ZodType): DashboardJsonSchema =>
  normalized(
    z.toJSONSchema(schema, { ...DASHBOARD_JSON_SCHEMA_CONVERT, override }),
  ) as DashboardJsonSchema

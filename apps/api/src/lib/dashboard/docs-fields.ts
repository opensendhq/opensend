import {
  DASHBOARD_DOCS_ANY_KEY,
  DASHBOARD_DOCS_ARRAY,
  DASHBOARD_DOCS_LIST_MARK,
  DASHBOARD_DOCS_NULL,
  DASHBOARD_DOCS_OBJECT,
  DASHBOARD_DOCS_PATH_SEPARATOR,
  DASHBOARD_DOCS_UNION,
  DASHBOARD_DOCS_UNKNOWN,
  docsAlways,
  docsAtLeast,
  docsAtMost,
  docsBetween,
  docsDefault,
  docsNumber,
  docsUpToCharacters,
  docsUpToItems,
} from '#api/constants/dashboard-docs'
import type {
  DashboardDocsField,
  DashboardDocsLimit,
} from '#api/types/interfaces/dashboard-docs'
import type { DashboardJsonSchema } from '#api/types/interfaces/dashboard-surfaces'

const isSchema = (value: unknown): value is DashboardJsonSchema =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const typesOf = (schema: DashboardJsonSchema): string[] => {
  if (Array.isArray(schema.type)) return schema.type
  return schema.type ? [schema.type] : []
}

const choicesOf = (schema: DashboardJsonSchema): DashboardJsonSchema[] =>
  Array.isArray(schema.anyOf) ? schema.anyOf.filter(isSchema) : [schema]

const itemsOf = (schema: DashboardJsonSchema): DashboardJsonSchema | null =>
  isSchema(schema.items) ? schema.items : null

const heldIn = (schema: DashboardJsonSchema): DashboardJsonSchema | null =>
  isSchema(schema.additionalProperties) ? schema.additionalProperties : null

const labelOf = (schema: DashboardJsonSchema): string => {
  if (schema.const !== undefined) return JSON.stringify(schema.const)
  const labels = choicesOf(schema).flatMap((choice) => {
    if (choice !== schema) return [labelOf(choice)]
    return typesOf(choice).map((type) => {
      if (type === DASHBOARD_DOCS_ARRAY) {
        const inner = labelOf(itemsOf(choice) ?? {})
        const wrapped = inner.includes(DASHBOARD_DOCS_UNION) ? `(${inner})` : inner
        return `${wrapped}${DASHBOARD_DOCS_LIST_MARK}`
      }
      const held = heldIn(choice)
      if (type === DASHBOARD_DOCS_OBJECT && !choice.properties && held) {
        return `Record<string, ${labelOf(held)}>`
      }
      return type
    })
  })
  const unique = [...new Set(labels.flatMap((label) => label.split(DASHBOARD_DOCS_UNION)))]
  if (unique.length === 0) return DASHBOARD_DOCS_UNKNOWN
  return [
    ...unique.filter((label) => label !== DASHBOARD_DOCS_NULL),
    ...unique.filter((label) => label === DASHBOARD_DOCS_NULL),
  ].join(DASHBOARD_DOCS_UNION)
}

const valuesOf = (schema: DashboardJsonSchema): string[] => {
  const found = choicesOf(schema).flatMap((choice) => {
    const items = itemsOf(choice)
    return [
      ...(Array.isArray(choice.enum) ? choice.enum : []),
      ...(items && Array.isArray(items.enum) ? items.enum : []),
    ]
  })
  return [...new Set(found.map(String))]
}

const limitsOf = (schema: DashboardJsonSchema): DashboardDocsLimit[] => {
  const parts = choicesOf(schema).flatMap((choice): DashboardDocsLimit[] => {
    const { maxItems, maxLength, minimum, maximum } = choice
    const said: DashboardDocsLimit[] = []
    if (typeof maxItems === 'number') said.push({ text: docsUpToItems(maxItems), values: [maxItems] })
    else if (typeof maxLength === 'number') {
      said.push({ text: docsUpToCharacters(maxLength), values: [maxLength] })
    }
    if (typeof minimum === 'number' && typeof maximum === 'number') {
      said.push({ text: docsBetween(minimum, maximum), values: [minimum, maximum] })
    } else if (typeof maximum === 'number') {
      said.push({ text: docsAtMost(maximum), values: [maximum] })
    } else if (typeof minimum === 'number' && minimum > 0) {
      said.push({ text: docsAtLeast(minimum), values: [minimum] })
    }
    return said
  })
  const preset = schema.default
  if (preset !== undefined) {
    const shown = typeof preset === 'string' ? preset : JSON.stringify(preset)
    parts.push({ text: docsDefault(shown), values: [shown] })
  }
  return parts
}

const noteOf = (schema: DashboardJsonSchema): string => {
  const described = schema.description ?? ''
  const fresh = limitsOf(schema).filter(
    (limit) =>
      !limit.values.every(
        (value) => described.includes(String(value)) || described.includes(docsNumber(value)),
      ),
  )
  return [...new Set(fresh.map((limit) => limit.text))].join(' ')
}

const fieldsIn = (schema: DashboardJsonSchema, prefix: string, depth: number): DashboardDocsField[] =>
  Object.entries(schema.properties ?? {}).flatMap(([name, field]) => {
    const path = prefix ? `${prefix}${DASHBOARD_DOCS_PATH_SEPARATOR}${name}` : name
    const values = valuesOf(field)
    const note = noteOf(field)
    const fixed = field.const
    const always = fixed === undefined ? '' : docsAlways(String(fixed))
    return [
      {
        path,
        depth,
        type: labelOf(field),
        required: schema.required?.includes(name) ?? false,
        description: field.description ?? always,
        ...(values.length > 0 ? { values } : {}),
        ...(note ? { note } : {}),
      },
      ...childrenOf(field, path, depth + 1),
    ]
  })

const childrenOf = (schema: DashboardJsonSchema, path: string, depth: number): DashboardDocsField[] =>
  choicesOf(schema).flatMap((choice) => {
    if (choice.properties) return fieldsIn(choice, path, depth)
    const items = itemsOf(choice)
    if (items) return childrenOf(items, `${path}${DASHBOARD_DOCS_LIST_MARK}`, depth)
    const held = heldIn(choice)
    if (held) {
      const inside = `${path}${DASHBOARD_DOCS_PATH_SEPARATOR}${DASHBOARD_DOCS_ANY_KEY}`
      return childrenOf(held, inside, depth)
    }
    return []
  })

export const docsFieldsOf = (schema: DashboardJsonSchema): DashboardDocsField[] => {
  const seen = new Set<string>()
  return childrenOf(schema, '', 0).filter((field) => {
    if (seen.has(field.path)) return false
    seen.add(field.path)
    return true
  })
}

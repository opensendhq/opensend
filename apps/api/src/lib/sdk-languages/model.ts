import { APP_PATHS } from '#api/constants/app-paths'
import { DASHBOARD_DOCS_RESOURCES } from '#api/constants/dashboard-docs'
import { DASHBOARD_SDK_TYPE_WORD } from '#api/constants/dashboard-sdk'
import { fillPath } from '#api/constants/paths'
import { PRODUCT_SITE_URL } from '#api/constants/product-config'
import { valuesOf } from '#api/constants/sets'
import {
  SDK_ID_FIELD,
  SDK_IDEMPOTENCY_FIELD,
  SDK_SCHEMA_ARRAY,
  SDK_SCHEMA_KINDS,
  SDK_SCHEMA_OBJECT,
  SDK_SHAPE_KINDS,
} from '#api/constants/sdk-languages'
import { docsKebab } from '#api/lib/dashboard/docs-examples'
import { dashboardJsonSchema } from '#api/lib/dashboard/json-schema'
import { dashboardSdkMethods } from '#api/lib/dashboard/methods'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type { DashboardJsonSchema } from '#api/types/interfaces/dashboard-surfaces'
import type {
  SdkField,
  SdkMethodModel,
  SdkModel,
  SdkShape,
  SdkShapeParts,
} from '#api/types/interfaces/sdk-languages'
import type { DashboardNamespace } from '#api/types/types/dashboard-sets'
import type { SdkLiteral, SdkShapeKind } from '#api/types/types/sdk-languages'
import { OPENSEND_PAGE_FIELDS } from '@open-send/sdk/constants/client'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const sdkPascal = (text: string): string =>
  text.replace(DASHBOARD_SDK_TYPE_WORD, (_word, _gap, letter: string) => letter.toUpperCase())

export const sdkShape =(kind: SdkShapeKind, parts: SdkShapeParts = {}): SdkShape => ({
  kind,
  description: parts.description ?? '',
  fields: parts.fields ?? [],
  values: parts.values ?? [],
  keys: parts.keys ?? [],
  item: parts.item ?? null,
  members: parts.members ?? [],
})

const typesOf = (schema: DashboardJsonSchema): string[] => {
  if (Array.isArray(schema.type)) return schema.type
  return schema.type ? [schema.type] : []
}

const descriptionOf = (schema: DashboardJsonSchema): string =>
  typeof schema.description === 'string' ? schema.description : ''

const sameShape = (left: SdkShape, right: SdkShape): boolean =>
  JSON.stringify(left) === JSON.stringify(right)

const unionOf = (parts: SdkShape[], description: string): SdkShape => {
  const members: SdkShape[] = []
  const values: SdkLiteral[] = []
  for (const part of parts.flatMap((shape) =>
    shape.kind === SDK_SHAPE_KINDS.UNION ? shape.members : [shape],
  )) {
    if (part.kind === SDK_SHAPE_KINDS.ANY) return sdkShape(SDK_SHAPE_KINDS.ANY, { description })
    if (part.kind === SDK_SHAPE_KINDS.LITERAL) {
      values.push(...part.values.filter((value) => !values.includes(value)))
      continue
    }
    if (!members.some((member) => sameShape(member, part))) members.push(part)
  }
  const literal = values.length > 0 ? [sdkShape(SDK_SHAPE_KINDS.LITERAL, { values })] : []
  const all = [...literal, ...members]
  if (all.length === 1) return { ...all[0]!, description: description || all[0]!.description }
  return sdkShape(SDK_SHAPE_KINDS.UNION, { description, members: all })
}

const objectOf = (schema: DashboardJsonSchema, output: boolean): SdkShape => {
  const description = descriptionOf(schema)
  if (isRecord(schema.properties)) {
    const required = new Set(schema.required ?? [])
    const fields: SdkField[] = Object.entries(schema.properties).map(([name, property]) => ({
      name,
      required: required.has(name) || (output && 'default' in property),
      description: descriptionOf(property),
      shape: sdkShapeOf(property, output),
    }))
    return sdkShape(SDK_SHAPE_KINDS.OBJECT, { description, fields })
  }
  const extra = schema.additionalProperties as DashboardJsonSchema | boolean | undefined
  const names = isRecord(schema.propertyNames) ? schema.propertyNames.enum : undefined
  return sdkShape(SDK_SHAPE_KINDS.MAP, {
    description,
    keys: Array.isArray(names) ? names.map(String) : [],
    item: sdkShapeOf(extra === false ? undefined : extra, output),
  })
}

const typedOf = (schema: DashboardJsonSchema, type: string, output: boolean): SdkShape => {
  if (type === SDK_SCHEMA_ARRAY) {
    return sdkShape(SDK_SHAPE_KINDS.LIST, {
      item: sdkShapeOf(schema.items as DashboardJsonSchema | undefined, output),
    })
  }
  if (type === SDK_SCHEMA_OBJECT) return objectOf(schema, output)
  return sdkShape(SDK_SCHEMA_KINDS[type] ?? SDK_SHAPE_KINDS.ANY)
}

export const sdkShapeOf = (
  schema: DashboardJsonSchema | boolean | undefined,
  output: boolean,
): SdkShape => {
  if (schema === undefined || typeof schema === 'boolean') return sdkShape(SDK_SHAPE_KINDS.ANY)
  const description = descriptionOf(schema)
  if ('const' in schema) {
    return sdkShape(SDK_SHAPE_KINDS.LITERAL, { description, values: [schema.const as SdkLiteral] })
  }
  if (Array.isArray(schema.enum)) {
    return sdkShape(SDK_SHAPE_KINDS.LITERAL, { description, values: schema.enum as SdkLiteral[] })
  }
  if (Array.isArray(schema.anyOf)) {
    return unionOf(
      (schema.anyOf as DashboardJsonSchema[]).map((part) => sdkShapeOf(part, output)),
      description,
    )
  }
  const types = typesOf(schema)
  if (types.length === 0) return sdkShape(SDK_SHAPE_KINDS.ANY, { description })
  return unionOf(
    types.map((type) => typedOf(schema, type, output)),
    description,
  )
}

export const sdkMethodOf = (method: DashboardMethod): SdkMethodModel => {
  const input = sdkShapeOf(dashboardJsonSchema(method.input), false)
  const id = input.fields.find((field) => field.name === SDK_ID_FIELD)
  const idFirst = Boolean(id?.required) && id?.shape.kind === SDK_SHAPE_KINDS.STRING
  const rest = idFirst
    ? { ...input, fields: input.fields.filter((field) => field.name !== SDK_ID_FIELD) }
    : input
  const place = { resource: docsKebab(method.namespace), method: method.call }
  return {
    name: method.name,
    namespace: method.namespace,
    call: method.call,
    verb: method.http.method,
    path: method.http.path,
    title: method.title,
    description: method.description,
    idFirst,
    idOnly: idFirst && rest.fields.length === 0,
    idempotent: input.fields.some((field) => field.name === SDK_IDEMPOTENCY_FIELD),
    rest,
    output: sdkShapeOf(dashboardJsonSchema(method.output), true),
    sample: isRecord(method.sample) ? method.sample : {},
    sdkDocs: `${PRODUCT_SITE_URL}${fillPath(APP_PATHS.DOCS_SDK_METHOD, place)}`,
    apiDocs: `${PRODUCT_SITE_URL}${fillPath(APP_PATHS.DOCS_API_METHOD, place)}`,
  }
}

export const sdkModelOf = (list: readonly DashboardMethod[]): SdkModel => {
  const methods = list.map(sdkMethodOf)
  const names = [...new Set(methods.map((method) => method.namespace))]
  return {
    methods,
    namespaces: names.map((name) => ({
      name,
      ...DASHBOARD_DOCS_RESOURCES[name as DashboardNamespace],
      methods: methods.filter((method) => method.namespace === name),
    })),
  }
}

export const sdkModel = (): SdkModel => sdkModelOf(dashboardSdkMethods())

export const sdkListFields = (method: SdkMethodModel): string[] => {
  const names = method.rest.fields.map((field) => field.name)
  if (!names.includes(OPENSEND_PAGE_FIELDS.LIMIT)) return []
  const paging: string[] = valuesOf(OPENSEND_PAGE_FIELDS)
  return names.filter((name) => paging.includes(name))
}

export const sdkLists = (model: SdkModel): SdkMethodModel[] =>
  model.methods.filter((method) => sdkListFields(method).length > 0)

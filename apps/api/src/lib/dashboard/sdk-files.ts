import {
  DASHBOARD_SDK_ARRAY,
  DASHBOARD_SDK_BOOLEAN,
  DASHBOARD_SDK_INPUTS_HEAD,
  DASHBOARD_SDK_KINDS_NAME,
  DASHBOARD_SDK_METHODS_HEAD,
  DASHBOARD_SDK_NUMBERS,
  DASHBOARD_SDK_OBJECT,
  DASHBOARD_SDK_QUOTE,
} from '#api/constants/dashboard-sdk'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type {
  DashboardJsonSchema,
  DashboardSdkEntry,
} from '#api/types/interfaces/dashboard-surfaces'
import { OPENSEND_FIELD_KINDS } from '@open-send/opensend/constants/cli'
import type { OpenSendFieldKind } from '@open-send/opensend/types/types/cli'

const quoted = (text: string): string =>
  `'${text.replace(DASHBOARD_SDK_QUOTE, (mark) => `\\${mark}`)}'`

const typesOf = (schema: DashboardJsonSchema): string[] => {
  if (Array.isArray(schema.type)) return schema.type
  return schema.type ? [schema.type] : []
}

const choicesOf = (schema: DashboardJsonSchema): DashboardJsonSchema[] =>
  Array.isArray(schema.anyOf) ? (schema.anyOf as DashboardJsonSchema[]) : [schema]

export const sdkFieldKind = (schema: DashboardJsonSchema): OpenSendFieldKind => {
  const choices = choicesOf(schema)
  const list = choices.find((choice) => typesOf(choice).includes(DASHBOARD_SDK_ARRAY))
  if (list) {
    const items = (list.items ?? {}) as DashboardJsonSchema
    return choicesOf(items).some((item) => typesOf(item).includes(DASHBOARD_SDK_OBJECT))
      ? OPENSEND_FIELD_KINDS.JSON
      : OPENSEND_FIELD_KINDS.LIST
  }
  const types = choices.flatMap(typesOf)
  if (types.includes(DASHBOARD_SDK_OBJECT)) return OPENSEND_FIELD_KINDS.JSON
  if (types.includes(DASHBOARD_SDK_BOOLEAN)) return OPENSEND_FIELD_KINDS.FLAG
  if (types.length > 0 && types.every((type) => DASHBOARD_SDK_NUMBERS.includes(type))) {
    return OPENSEND_FIELD_KINDS.NUMBER
  }
  return OPENSEND_FIELD_KINDS.TEXT
}

const kindName = (kind: OpenSendFieldKind): string => {
  const [name] = Object.entries(OPENSEND_FIELD_KINDS).find(([, value]) => value === kind) ?? []
  return `${DASHBOARD_SDK_KINDS_NAME}.${name ?? ''}`
}

export const sdkMethodsFile = (methods: readonly DashboardMethod[]): string =>
  [
    ...DASHBOARD_SDK_METHODS_HEAD,
    ...methods.flatMap((method) => [
      '  {',
      `    name: ${quoted(method.name)},`,
      `    namespace: ${quoted(method.namespace)},`,
      `    call: ${quoted(method.call)},`,
      `    verb: ${quoted(method.http.method)},`,
      `    path: ${quoted(method.http.path)},`,
      `    title: ${quoted(method.title)},`,
      '  },',
    ]),
    ']',
    '',
  ].join('\n')

export const sdkInputsFile = (entries: readonly DashboardSdkEntry[]): string =>
  [
    ...DASHBOARD_SDK_INPUTS_HEAD,
    ...entries.flatMap(({ method, schema }) => {
      const fields = Object.entries(schema.properties ?? {})
      return [
        `  ${quoted(method.name)}: [`,
        ...fields.map(
          ([name, field]) =>
            `    { name: ${quoted(name)}, kind: ${kindName(sdkFieldKind(field))}, required: ${String(schema.required?.includes(name) ?? false)} },`,
        ),
        '  ],',
      ]
    }),
    '}',
    '',
  ].join('\n')

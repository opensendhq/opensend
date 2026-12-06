import {
  DASHBOARD_SDK_DOC_END,
  DASHBOARD_SDK_DOC_END_ESCAPED,
  DASHBOARD_SDK_INPUTS_NAME,
  DASHBOARD_SDK_NEWLINE,
  DASHBOARD_SDK_OUTPUTS_NAME,
  DASHBOARD_SDK_QUOTE,
  DASHBOARD_SDK_SEE,
  DASHBOARD_SDK_TYPE_DOT,
  DASHBOARD_SDK_TYPE_GAPS,
  DASHBOARD_SDK_TYPE_HOIST_MIN,
  DASHBOARD_SDK_TYPE_IDENTIFIER,
  DASHBOARD_SDK_TYPE_MODES,
  DASHBOARD_SDK_TYPE_NAMES,
  DASHBOARD_SDK_TYPE_SIMPLE,
  DASHBOARD_SDK_TYPE_WORD,
  dashboardSdkCallsLine,
} from '#api/constants/dashboard-sdk'
import { APP_PATHS } from '#api/constants/app-paths'
import { fillPath, openApiPath } from '#api/constants/paths'
import { PRODUCT_SITE_URL } from '#api/constants/product-config'
import { docsKebab } from '#api/lib/dashboard/docs-examples'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type {
  DashboardJsonSchema,
  DashboardSdkTypeEntry,
  DashboardSdkTypePrinter,
  DashboardSdkTypeSchemas,
} from '#api/types/interfaces/dashboard-surfaces'
import type { DashboardSdkTypeMode } from '#api/types/types/dashboard-surfaces'
import type { ZodTypeAny } from 'zod'
import { zodToJsonSchema } from 'zod-to-json-schema'

const literal = (value: unknown): string =>
  typeof value === 'string'
    ? `'${value.replace(DASHBOARD_SDK_QUOTE, (mark) => `\\${mark}`)}'`
    : JSON.stringify(value)

const keyOf = (name: string): string =>
  DASHBOARD_SDK_TYPE_IDENTIFIER.test(name) ? name : literal(name)

const pascal = (text: string): string =>
  text.replace(DASHBOARD_SDK_TYPE_WORD, (_word, _gap, letter: string) => letter.toUpperCase())

const docOf = (text: unknown): string[] => {
  if (typeof text !== 'string' || !text.trim()) return []
  const lines = text.replace(DASHBOARD_SDK_DOC_END, DASHBOARD_SDK_DOC_END_ESCAPED).split(DASHBOARD_SDK_NEWLINE)
  if (lines.length === 1) return [`/** ${lines[0]} */`]
  return ['/**', ...lines.map((line) => ` * ${line}`.trimEnd()), ' */']
}

const indented = (text: string, pad: string): string => text.split('\n').join(`\n${pad}`)

const docTextOf = (method: DashboardMethod, mode: DashboardSdkTypeMode): string => {
  const head = `${method.title}. ${method.description}`
  if (mode !== DASHBOARD_SDK_TYPE_MODES.INPUT) return head
  const place = { resource: docsKebab(method.namespace), method: method.call }
  return [
    head,
    '',
    dashboardSdkCallsLine(method.http.method, openApiPath(method.http.path)),
    `${DASHBOARD_SDK_SEE} ${PRODUCT_SITE_URL}${fillPath(APP_PATHS.DOCS_SDK_METHOD, place)}`,
    `${DASHBOARD_SDK_SEE} ${PRODUCT_SITE_URL}${fillPath(APP_PATHS.DOCS_API_METHOD, place)}`,
  ].join('\n')
}

const unionOf = (parts: string[]): string => {
  const unique = [...new Set(parts)]
  if (unique.includes('unknown')) return 'unknown'
  return unique.length === 0 ? 'never' : unique.join(' | ')
}

const arrayOf = (item: string): string =>
  DASHBOARD_SDK_TYPE_SIMPLE.test(item) ? `${item}[]` : `Array<${item}>`

const schemasOf = (value: unknown): DashboardJsonSchema[] =>
  Array.isArray(value) ? (value as DashboardJsonSchema[]) : []

const typesOf = (schema: DashboardJsonSchema): string[] => {
  if (Array.isArray(schema.type)) return schema.type
  return schema.type ? [schema.type] : []
}

const printType = (
  schema: DashboardJsonSchema | boolean | undefined,
  mode: DashboardSdkTypeMode,
  printer: DashboardSdkTypePrinter,
  path: string,
): string => {
  if (schema === undefined || schema === true) return 'unknown'
  if (schema === false) return 'never'
  if ('const' in schema) return literal(schema.const)
  if (Array.isArray(schema.enum)) return unionOf(schema.enum.map(literal))
  if (Array.isArray(schema.anyOf)) {
    return unionOf(schemasOf(schema.anyOf).map((part) => printType(part, mode, printer, path)))
  }
  if (Array.isArray(schema.allOf)) {
    return schemasOf(schema.allOf)
      .map((part) => printType(part, mode, printer, path))
      .join(' & ')
  }
  const types = typesOf(schema)
  if (types.length === 0) return 'unknown'
  return unionOf(
    types.map((type) => {
      if (type === 'array') {
        return arrayOf(printType(schema.items as DashboardJsonSchema | undefined, mode, printer, path))
      }
      if (type === 'object') return printObject(schema, mode, printer, path)
      return DASHBOARD_SDK_TYPE_NAMES[type] ?? 'unknown'
    }),
  )
}

const printObject = (
  schema: DashboardJsonSchema,
  mode: DashboardSdkTypeMode,
  printer: DashboardSdkTypePrinter,
  path: string,
): string => {
  const properties = Object.entries(schema.properties ?? {})
  const required = new Set(schema.required ?? [])
  const lines: string[] = []
  for (const [name, property] of properties) {
    const needed =
      required.has(name) || (mode === DASHBOARD_SDK_TYPE_MODES.OUTPUT && 'default' in property)
    lines.push(...docOf(property.description))
    lines.push(
      `${keyOf(name)}${needed ? '' : '?'}: ${indented(printType(property, mode, printer, `${path}.${name}`), '  ')}`,
    )
  }
  const extra = schema.additionalProperties as DashboardJsonSchema | boolean | undefined
  if (extra !== undefined && extra !== false) {
    const value = printType(extra === true ? undefined : extra, mode, printer, `${path}.value`)
    const named = (schema.propertyNames as DashboardJsonSchema | undefined)?.enum
    if (Array.isArray(named) && properties.length === 0) {
      return `{ [Key in ${unionOf(named.map(literal))}]?: ${value} }`
    }
    lines.push(`[key: string]: ${properties.length ? 'unknown' : indented(value, '  ')}`)
  }
  if (lines.length === 0) return 'Record<string, never>'
  const text = `{\n  ${lines.map((line) => indented(line, '  ')).join('\n  ')}\n}`
  printer.counts.set(text, (printer.counts.get(text) ?? 0) + 1)
  if (!printer.firstPath.has(text)) printer.firstPath.set(text, path)
  return printer.names.get(text) ?? text
}

const schemaOf = (schema: ZodTypeAny, mode: DashboardSdkTypeMode): DashboardJsonSchema =>
  zodToJsonSchema(schema, {
    $refStrategy: 'none',
    pipeStrategy: mode,
    effectStrategy: 'input',
  }) as DashboardJsonSchema

const printerOf = (): DashboardSdkTypePrinter => ({
  counts: new Map(),
  names: new Map(),
  firstPath: new Map(),
})

const printed = (
  schemas: DashboardSdkTypeSchemas[],
  printer: DashboardSdkTypePrinter,
): DashboardSdkTypeEntry[] =>
  schemas.map(({ method, input, output }) => {
    const base = `${pascal(method.namespace)}${pascal(method.call)}`
    return {
      method,
      input: printType(input, DASHBOARD_SDK_TYPE_MODES.INPUT, printer, `${base}Input`),
      output: printType(output, DASHBOARD_SDK_TYPE_MODES.OUTPUT, printer, `${base}Output`),
    }
  })

const blockOf = (
  entries: DashboardSdkTypeEntry[],
  mode: DashboardSdkTypeMode,
  name: string,
): string[] => {
  const namespaces = [...new Set(entries.map((entry) => entry.method.namespace))]
  const seen = new Map<string, string>()
  return [
    `export interface ${name} {`,
    ...namespaces.flatMap((namespace) => [
      `  ${namespace}: {`,
      ...entries
        .filter((entry) => entry.method.namespace === namespace)
        .flatMap((entry) => {
          const text = entry[mode]
          const known = seen.get(text)
          if (!known && text.length >= DASHBOARD_SDK_TYPE_HOIST_MIN) {
            seen.set(text, `${name}['${entry.method.namespace}']['${entry.method.call}']`)
          }
          return [
            ...docOf(docTextOf(entry.method, mode)).map((line) => `    ${line}`),
            `    ${keyOf(entry.method.call)}: ${known ?? indented(text, '    ')}`,
          ]
        }),
      '  }',
    ]),
    '}',
  ]
}

export const sdkTypesFile = (methods: readonly DashboardMethod[]): string => {
  const schemas = methods.map((method) => ({
    method,
    input: schemaOf(method.input, DASHBOARD_SDK_TYPE_MODES.INPUT),
    output: schemaOf(method.output, DASHBOARD_SDK_TYPE_MODES.OUTPUT),
  }))
  const first = printerOf()
  printed(schemas, first)
  const second = printerOf()
  const used = new Set<string>()
  const hoisted = [...first.counts]
    .filter(([text, count]) => count > 1 && text.length >= DASHBOARD_SDK_TYPE_HOIST_MIN)
    .sort((left, right) => left[0].length - right[0].length)
  for (const [text] of hoisted) {
    let alias = pascal((first.firstPath.get(text) ?? '').replace(DASHBOARD_SDK_TYPE_DOT, ' '))
    while (used.has(alias)) alias = `${alias}Item`
    used.add(alias)
    second.names.set(text, alias)
  }
  const entries = printed(schemas, second)
  const body = [
    ...blockOf(entries, DASHBOARD_SDK_TYPE_MODES.INPUT, DASHBOARD_SDK_INPUTS_NAME),
    '',
    ...blockOf(entries, DASHBOARD_SDK_TYPE_MODES.OUTPUT, DASHBOARD_SDK_OUTPUTS_NAME),
    '',
  ]
  const words = new Set(body.join('\n').split(DASHBOARD_SDK_TYPE_GAPS))
  const aliases = [...second.names]
    .filter(([, alias]) => words.has(alias))
    .map(([text, alias]) => `type ${alias} = ${text}`)
  return [...aliases, '', ...body].join('\n')
}

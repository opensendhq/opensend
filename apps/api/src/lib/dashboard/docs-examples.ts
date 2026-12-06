import {
  DASHBOARD_DOCS_BARE_WORD,
  DASHBOARD_DOCS_CONTINUE,
  DASHBOARD_DOCS_FLAG_MARK,
  DASHBOARD_DOCS_ID_FIELD,
  DASHBOARD_DOCS_IDENTIFIER,
  DASHBOARD_DOCS_INDENT,
  DASHBOARD_DOCS_INLINE_MAX,
  DASHBOARD_DOCS_JS_ESCAPED,
  DASHBOARD_DOCS_LIST_SEPARATOR,
  DASHBOARD_DOCS_PLAIN_TEXT,
  DASHBOARD_DOCS_SHELL_QUOTE,
  DASHBOARD_DOCS_SINGLE_QUOTE,
  DASHBOARD_DOCS_STEP,
  DASHBOARD_DOCS_UPPER,
} from '#api/constants/dashboard-docs'
import { DASHBOARD_EFFECTS, DASHBOARD_HTTP_METHODS } from '#api/constants/dashboard-sets'
import { PATH_PARAM } from '#api/constants/paths'
import { PRODUCT_SLUG } from '#api/constants/product-config'
import { dashboardToolName } from '#api/lib/dashboard/catalog'
import { sdkFieldKind } from '#api/lib/dashboard/sdk-files'
import type { DashboardMethod } from '#api/types/interfaces/dashboard'
import type { DashboardDocsRendered, DashboardDocsSent } from '#api/types/interfaces/dashboard-docs'
import type { DashboardJsonSchema } from '#api/types/interfaces/dashboard-surfaces'
import { CLI_BIN, CLI_FALSE, CLI_FLAG_EQUALS, CLI_YES_FLAG } from '@open-send/cli/constants/cli'
import { OPENSEND_KEY_ENV, OPENSEND_URL_ENV } from '@open-send/opensend/constants/client'
import { OPENSEND_FIELD_KINDS } from '@open-send/opensend/constants/methods'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export const docsKebab = (name: string): string =>
  name.replace(DASHBOARD_DOCS_UPPER, (letter) => `-${letter.toLowerCase()}`)

const sampleOf = (method: DashboardMethod): Record<string, unknown> =>
  isRecord(method.sample) ? method.sample : {}

const shellWord = (text: string): string =>
  DASHBOARD_DOCS_BARE_WORD.test(text)
    ? text
    : `'${text.replace(DASHBOARD_DOCS_SINGLE_QUOTE, DASHBOARD_DOCS_SHELL_QUOTE)}'`

const pretty = (value: unknown): string => JSON.stringify(value, null, DASHBOARD_DOCS_INDENT)

export const docsCurlOf = (sent: DashboardDocsSent): string => {
  const url = new URL(sent.url)
  const head = sent.verb === DASHBOARD_HTTP_METHODS.GET ? 'curl' : `curl -X ${sent.verb}`
  const body: unknown = sent.body === null ? null : JSON.parse(sent.body)
  return [
    `${head} "$${OPENSEND_URL_ENV}${url.pathname}${url.search}"`,
    `-H "Authorization: Bearer $${OPENSEND_KEY_ENV}"`,
    ...(body === null ? [] : ['-H "Content-Type: application/json"', `-d ${shellWord(pretty(body))}`]),
  ].join(DASHBOARD_DOCS_CONTINUE)
}

const textOf = (text: string): string =>
  DASHBOARD_DOCS_PLAIN_TEXT.test(text)
    ? `'${text.replace(DASHBOARD_DOCS_JS_ESCAPED, (mark) => `\\${mark}`)}'`
    : JSON.stringify(text)

const literalOf = (value: unknown, indent: string): string => {
  if (typeof value === 'string') return textOf(value)
  if (value === null || typeof value !== 'object') return String(value)
  const inner = `${indent}${DASHBOARD_DOCS_STEP}`
  if (Array.isArray(value)) {
    const parts = value.map((item) => literalOf(item, inner))
    const flat = `[${parts.join(', ')}]`
    const simple = value.every((item) => item === null || typeof item !== 'object')
    if (simple && flat.length <= DASHBOARD_DOCS_INLINE_MAX) return flat
    return `[\n${parts.map((part) => `${inner}${part},`).join('\n')}\n${indent}]`
  }
  const entries = Object.entries(value)
  if (entries.length === 0) return '{}'
  const lines = entries.map(
    ([key, held]) =>
      `${inner}${DASHBOARD_DOCS_IDENTIFIER.test(key) ? key : textOf(key)}: ${literalOf(held, inner)},`,
  )
  return `{\n${lines.join('\n')}\n${indent}}`
}

export const docsSdkCallOf = (method: DashboardMethod): string => {
  const { [DASHBOARD_DOCS_ID_FIELD]: id, ...rest } = sampleOf(method)
  const named = typeof id === 'string'
  const input = named ? rest : sampleOf(method)
  const args = [
    ...(named ? [textOf(id)] : []),
    ...(Object.keys(input).length > 0 ? [literalOf(input, '')] : []),
  ]
  return `await ${PRODUCT_SLUG}.${method.namespace}.${method.call}(${args.join(', ')})`
}

export const docsCommandOf = (method: DashboardMethod): string =>
  `${CLI_BIN} ${docsKebab(method.namespace)} ${docsKebab(method.call)}`

export const docsCliOf = (
  method: DashboardMethod,
  schema: DashboardJsonSchema,
): DashboardDocsRendered => {
  const sample = sampleOf(method)
  const params = [...method.http.path.matchAll(PATH_PARAM)]
    .map((match) => match[1] ?? '')
    .filter((name) => typeof sample[name] === 'string' || typeof sample[name] === 'number')
  const positional = new Set(params)
  const pairs = Object.entries(sample)
    .filter(([name]) => !positional.has(name))
    .map(([name, value]) => {
      const flag = `${DASHBOARD_DOCS_FLAG_MARK}${docsKebab(name)}`
      const kind = sdkFieldKind(schema.properties?.[name] ?? {})
      if (kind === OPENSEND_FIELD_KINDS.FLAG) {
        return value === false ? [`${flag}${CLI_FLAG_EQUALS}${CLI_FALSE}`] : [flag]
      }
      if (kind === OPENSEND_FIELD_KINDS.JSON) return [flag, JSON.stringify(value)]
      if (kind === OPENSEND_FIELD_KINDS.LIST) {
        const items: unknown[] = Array.isArray(value) ? value : [value]
        return [flag, items.map(String).join(DASHBOARD_DOCS_LIST_SEPARATOR)]
      }
      return [flag, String(value)]
    })
  const words = [
    docsKebab(method.namespace),
    docsKebab(method.call),
    ...params.map((name) => String(sample[name])),
  ]
  const confirmed = method.effect === DASHBOARD_EFFECTS.DESTROY ? [[CLI_YES_FLAG]] : []
  const head = [CLI_BIN, ...words].map(shellWord).join(' ')
  const tails = [...pairs, ...confirmed].map((pair) => pair.map(shellWord).join(' '))
  const flat = [head, ...tails].join(' ')
  return {
    code: flat.length <= DASHBOARD_DOCS_INLINE_MAX ? flat : [head, ...tails].join(DASHBOARD_DOCS_CONTINUE),
    argv: [...words, ...pairs.flat(), ...confirmed.flat()],
  }
}

export const docsToolCallOf = (
  method: DashboardMethod,
  tools: readonly DashboardMethod[],
): string | null =>
  tools.includes(method)
    ? pretty({ name: dashboardToolName(method), arguments: sampleOf(method) })
    : null

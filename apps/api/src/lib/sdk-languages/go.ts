import { DASHBOARD_CAMEL_HUMP } from '#api/constants/dashboard'
import {
  DASHBOARD_DOCS_INLINE_MAX,
  DASHBOARD_DOCS_SDK_CODES,
} from '#api/constants/dashboard-docs'
import { DASHBOARD_WEBHOOK_SIGNATURE_HEADER } from '#api/constants/dashboard-webhooks'
import {
  PRODUCT_API_URL,
  PRODUCT_GO_MODULE,
  PRODUCT_GO_PACKAGE,
} from '#api/constants/product-config'
import { valuesOf } from '#api/constants/sets'
import {
  SDK_GO_AGENT,
  SDK_GO_ALIGN_RATIO,
  SDK_GO_ALIGN_SMALL,
  SDK_GO_ANY,
  SDK_GO_CALL_SUFFIX,
  SDK_GO_CLIENT,
  SDK_GO_CODE_DETAILS,
  SDK_GO_CODE_PREFIX,
  SDK_GO_CONTEXT,
  SDK_GO_CONTEXT_PARAMS,
  SDK_GO_DIGIT_PREFIX,
  SDK_GO_DIGIT_START,
  SDK_GO_FILES,
  SDK_GO_FLOOR,
  SDK_GO_GENERATED,
  SDK_GO_HUMP,
  SDK_GO_ID_ARG,
  SDK_GO_ID_PARAMS,
  SDK_GO_INDENT,
  SDK_GO_INFERRED,
  SDK_GO_INITIALISMS,
  SDK_GO_INPUT,
  SDK_GO_INPUT_ARG,
  SDK_GO_KINDS,
  SDK_GO_LONE_SURROGATE,
  SDK_GO_MESSAGE_PREFIX,
  SDK_GO_NEW_NULLABLE,
  SDK_GO_NIL,
  SDK_GO_NULL,
  SDK_GO_NULLABLE,
  SDK_GO_NUMBERS,
  SDK_GO_OMIT,
  SDK_GO_OUTPUT,
  SDK_GO_PLURAL,
  SDK_GO_QUALIFIER,
  SDK_GO_POINTER_HELPERS,
  SDK_GO_RESERVED_CALLS,
  SDK_GO_RESERVED_FIELDS,
  SDK_GO_RESOURCE_SUFFIX,
  SDK_GO_RESULT,
  SDK_GO_ROOT,
  SDK_GO_SCALARS,
  SDK_GO_SHAPE_SCALARS,
  SDK_GO_TAG_UNSAFE,
  SDK_GO_VALUE,
  SDK_GO_VERSION,
  SDK_GO_WORD_BREAK,
} from '#api/constants/sdk-go'
import {
  SDK_ID_FIELD,
  SDK_LANGUAGE_IDS,
  SDK_PAGE_ITEMS,
  SDK_PAGE_MORE,
  SDK_PAGE_NEXT,
  SDK_SHAPE_KINDS,
} from '#api/constants/sdk-languages'
import { sdkListFields, sdkLists, sdkShape } from '#api/lib/sdk-languages/model'
import type { DashboardDocsLanguageFacts } from '#api/types/interfaces/dashboard-docs'
import type {
  SdkField,
  SdkFile,
  SdkGoConstant,
  SdkGoEntry,
  SdkGoFieldType,
  SdkGoMethodTypes,
  SdkGoState,
  SdkGoStripped,
  SdkGoStruct,
  SdkGoType,
  SdkLanguage,
  SdkMethodModel,
  SdkModel,
  SdkShape,
} from '#api/types/interfaces/sdk-languages'
import type { SdkGoKind, SdkLiteral } from '#api/types/types/sdk-languages'
import {
  OPENSEND_ABORTED_MESSAGE,
  OPENSEND_BROWSER_REFUSED,
  OPENSEND_ERROR_CODES,
  OPENSEND_INVALID_ADDRESS,
  OPENSEND_INVALID_KEY,
  OPENSEND_KEY_ENV,
  OPENSEND_MS_PER_SECOND,
  OPENSEND_NETWORK_MESSAGE,
  OPENSEND_PAGE_LIMIT,
  OPENSEND_RATE_LIMITED,
  OPENSEND_REQUEST_ID_HEADER,
  OPENSEND_RETRIES_MAX,
  OPENSEND_RETRY_AFTER_HEADER,
  OPENSEND_RETRY_BASE_MS,
  OPENSEND_RETRY_STATUSES,
  OPENSEND_RETRY_WAIT_MAX_MS,
  OPENSEND_SAFE_VERBS,
  OPENSEND_SIGNATURE_BODY,
  OPENSEND_SIGNATURE_MISSING,
  OPENSEND_SIGNATURE_NO_SECRET,
  OPENSEND_SIGNATURE_OLD,
  OPENSEND_SIGNATURE_TOLERANCE_S,
  OPENSEND_SIGNATURE_WRONG,
  OPENSEND_TIMEOUT_MAX,
  OPENSEND_TIMEOUT_MESSAGE,
  OPENSEND_TIMEOUT_MS,
  OPENSEND_UNEXPECTED_MESSAGE,
  OPENSEND_URL_ENV,
} from '@open-send/sdk/constants/client'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const goWord = (word: string): string => {
  const upper = word.toUpperCase()
  if (SDK_GO_INITIALISMS.includes(upper)) return upper
  const stem = upper.slice(0, -SDK_GO_PLURAL.length)
  if (word.endsWith(SDK_GO_PLURAL) && stem.length > 1 && SDK_GO_INITIALISMS.includes(stem)) {
    return `${stem}${SDK_GO_PLURAL}`
  }
  return `${word.charAt(0).toUpperCase()}${word.slice(1)}`
}

export const goName = (name: string): string => {
  const joined = name
    .replace(DASHBOARD_CAMEL_HUMP, SDK_GO_HUMP)
    .split(SDK_GO_WORD_BREAK)
    .filter(Boolean)
    .map(goWord)
    .join('')
  return SDK_GO_DIGIT_START.test(joined) ? `${SDK_GO_DIGIT_PREFIX}${joined}` : joined
}

export const goResourceName = (namespace: string): string => {
  const name = goName(namespace)
  return SDK_GO_RESERVED_FIELDS.includes(name) ? `${name}${SDK_GO_RESOURCE_SUFFIX}` : name
}

export const goCallName = (call: string): string => {
  const name = goName(call)
  return SDK_GO_RESERVED_CALLS.includes(name) ? `${name}${SDK_GO_CALL_SUFFIX}` : name
}

export const goString = (text: string): string => {
  if (SDK_GO_LONE_SURROGATE.test(text)) {
    throw new Error(`Go cannot write ${JSON.stringify(text)}: it holds half of a character`)
  }
  return JSON.stringify(text)
}

const goType = (kind: SdkGoKind, name: string, item: SdkGoType | null): SdkGoType => ({
  kind,
  name,
  item,
})

const scalarType = (name: string): SdkGoType => goType(SDK_GO_KINDS.SCALAR, name, null)

const anyType = (): SdkGoType => goType(SDK_GO_KINDS.ANY, SDK_GO_ANY, null)

const freeObject = (): SdkGoType => goType(SDK_GO_KINDS.MAP, '', anyType())

export const goTypeText = (type: SdkGoType, own: string): string => {
  const item = type.item ? goTypeText(type.item, own) : ''
  if (type.kind === SDK_GO_KINDS.SLICE) return `[]${item}`
  if (type.kind === SDK_GO_KINDS.MAP) return `map[string]${item}`
  if (type.kind === SDK_GO_KINDS.POINTER) return `*${item}`
  if (type.kind === SDK_GO_KINDS.NULLABLE) return `${own}${SDK_GO_NULLABLE}[${item}]`
  if (type.kind === SDK_GO_KINDS.STRUCT || type.kind === SDK_GO_KINDS.NAMED) {
    return `${own}${type.name}`
  }
  return type.name
}

const holdsNull = (shape: SdkShape): boolean =>
  shape.kind === SDK_SHAPE_KINDS.NULL ||
  (shape.kind === SDK_SHAPE_KINDS.LITERAL && shape.values.includes(null))

const withoutNull = (shape: SdkShape): SdkShape | null => {
  if (shape.kind === SDK_SHAPE_KINDS.NULL) return null
  if (shape.kind !== SDK_SHAPE_KINDS.LITERAL) return shape
  const values = shape.values.filter((value) => value !== null)
  return values.length > 0 ? { ...shape, values } : null
}

const strippedOf = (shape: SdkShape): SdkGoStripped => {
  const parts = shape.kind === SDK_SHAPE_KINDS.UNION ? shape.members : [shape]
  const nullable = parts.some(holdsNull)
  if (!nullable) return { shape, nullable }
  const kept = parts.map(withoutNull).filter((part): part is SdkShape => part !== null)
  if (kept.length === 0) return { shape: sdkShape(SDK_SHAPE_KINDS.ANY), nullable }
  if (kept.length === 1) return { shape: kept[0]!, nullable }
  return { shape: sdkShape(SDK_SHAPE_KINDS.UNION, { members: kept }), nullable }
}

const literalType = (values: SdkLiteral[]): SdkGoType => {
  if (values.every((value) => typeof value === 'string')) return scalarType(SDK_GO_SCALARS.STRING)
  if (values.every((value) => typeof value === 'boolean')) return scalarType(SDK_GO_SCALARS.BOOL)
  if (values.every((value) => typeof value === 'number')) {
    return scalarType(
      values.every((value) => Number.isInteger(value)) ? SDK_GO_SCALARS.INT : SDK_GO_SCALARS.FLOAT,
    )
  }
  return anyType()
}

const scalarOf = (shape: SdkShape): string | null => {
  if (shape.kind === SDK_SHAPE_KINDS.LITERAL) {
    const type = literalType(shape.values)
    return type.kind === SDK_GO_KINDS.SCALAR ? type.name : null
  }
  return SDK_GO_SHAPE_SCALARS[shape.kind] ?? null
}

const unionType = (members: SdkShape[]): SdkGoType => {
  const names = members.map(scalarOf)
  const distinct = [...new Set(names)]
  if (distinct.length === 1 && distinct[0]) return scalarType(distinct[0])
  if (names.every((name) => name !== null && SDK_GO_NUMBERS.includes(name))) {
    return scalarType(SDK_GO_SCALARS.FLOAT)
  }
  return anyType()
}

const nilable = (type: SdkGoType): SdkGoType =>
  type.kind === SDK_GO_KINDS.SCALAR || type.kind === SDK_GO_KINDS.STRUCT
    ? goType(SDK_GO_KINDS.POINTER, '', type)
    : type

const freeName = (hint: string, state: SdkGoState): string => {
  let name = hint
  let count = 1
  while (state.names.has(name)) {
    count += 1
    name = `${hint}${count}`
  }
  return name
}

const elementType = (shape: SdkShape | null, hint: string, state: SdkGoState): SdkGoType => {
  const stripped = strippedOf(shape ?? sdkShape(SDK_SHAPE_KINDS.ANY))
  const base = baseType(stripped.shape, hint, state)
  return stripped.nullable ? nilable(base) : base
}

const fieldType = (field: SdkField, hint: string, state: SdkGoState): SdkGoFieldType => {
  const stripped = strippedOf(field.shape)
  const base = baseType(stripped.shape, hint, state)
  if (!stripped.nullable) return { type: field.required ? base : nilable(base), omit: !field.required }
  if (field.required) return { type: nilable(base), omit: false }
  return { type: goType(SDK_GO_KINDS.NULLABLE, '', base), omit: true }
}

const structOf = (shape: SdkShape, hint: string, state: SdkGoState): string => {
  const name = freeName(hint, state)
  state.names.add(name)
  const entry: SdkGoStruct = { name, fields: [] }
  state.structs.push(entry)
  const taken = new Set<string>()
  for (const field of shape.fields) {
    const fieldName = goName(field.name)
    if (taken.has(fieldName)) throw new Error(`${name} has two fields that Go calls ${fieldName}`)
    if (SDK_GO_TAG_UNSAFE.test(field.name)) {
      throw new Error(`${name} has a field Go cannot tag: ${JSON.stringify(field.name)}`)
    }
    taken.add(fieldName)
    entry.fields.push({ name: fieldName, json: field.name, ...fieldType(field, `${name}${fieldName}`, state) })
  }
  return name
}

function baseType(shape: SdkShape, hint: string, state: SdkGoState): SdkGoType {
  const scalar = SDK_GO_SHAPE_SCALARS[shape.kind]
  if (scalar) return scalarType(scalar)
  if (shape.kind === SDK_SHAPE_KINDS.LITERAL) return literalType(shape.values)
  if (shape.kind === SDK_SHAPE_KINDS.UNION) return unionType(shape.members)
  if (shape.kind === SDK_SHAPE_KINDS.LIST) {
    return goType(SDK_GO_KINDS.SLICE, '', elementType(shape.item, hint, state))
  }
  if (shape.kind === SDK_SHAPE_KINDS.MAP) {
    return goType(SDK_GO_KINDS.MAP, '', elementType(shape.item, `${hint}${SDK_GO_VALUE}`, state))
  }
  if (shape.kind === SDK_SHAPE_KINDS.OBJECT) {
    return shape.fields.length > 0
      ? goType(SDK_GO_KINDS.STRUCT, structOf(shape, hint, state), null)
      : freeObject()
  }
  return anyType()
}

const topType = (shape: SdkShape, name: string, state: SdkGoState): SdkGoType => {
  if (shape.kind === SDK_SHAPE_KINDS.OBJECT && shape.fields.length > 0) {
    return goType(SDK_GO_KINDS.STRUCT, structOf(shape, name, state), null)
  }
  const target = elementType(shape, name, state)
  state.names.add(name)
  state.aliases.push({ name, type: target })
  return goType(SDK_GO_KINDS.NAMED, name, target)
}

const takesInput = (method: SdkMethodModel): boolean =>
  method.rest.fields.length > 0 || method.rest.kind !== SDK_SHAPE_KINDS.OBJECT

export const goMethodTypes = (method: SdkMethodModel): SdkGoMethodTypes => {
  const state: SdkGoState = { names: new Set(), structs: [], aliases: [] }
  const prefix = `${goName(method.namespace)}${goName(method.call)}`
  const input = takesInput(method) ? topType(method.rest, `${prefix}${SDK_GO_INPUT}`, state) : null
  const output = topType(method.output, `${prefix}${SDK_GO_OUTPUT}`, state)
  return { input, output, structs: state.structs, aliases: state.aliases }
}

const inputParam = (input: SdkGoType): SdkGoType =>
  input.kind === SDK_GO_KINDS.STRUCT ? goType(SDK_GO_KINDS.POINTER, '', input) : input

const tagOf = (json: string, omit: boolean): string =>
  `\`json:"${json}${omit ? SDK_GO_OMIT : ''}"\``

const structLines = (entry: SdkGoStruct): string[] => {
  if (entry.fields.length === 0) return [`type ${entry.name} struct{}`]
  const types = entry.fields.map((field) => goTypeText(field.type, ''))
  const nameWidth = Math.max(...entry.fields.map((field) => field.name.length)) + 1
  const typeWidth = Math.max(...types.map((type) => type.length)) + 1
  return [
    `type ${entry.name} struct {`,
    ...entry.fields.map(
      (field, place) =>
        `${SDK_GO_INDENT}${field.name.padEnd(nameWidth)}${(types[place] ?? '').padEnd(typeWidth)}${tagOf(field.json, field.omit)}`,
    ),
    '}',
  ]
}

const claimed = (names: Set<string>, name: string): void => {
  if (names.has(name)) throw new Error(`the Go SDK would declare ${name} twice`)
  names.add(name)
}

const fileHead = (): string => `${SDK_GO_GENERATED}\n\npackage ${PRODUCT_GO_PACKAGE}\n`

const goListName = (method: SdkMethodModel): string =>
  `${goResourceName(method.namespace)}.${goCallName(method.call)}`

const listPageLines = (method: SdkMethodModel, types: SdkGoMethodTypes): string[] => {
  const output = goTypeText(types.output, '')
  const fields = types.structs.find((entry) => entry.name === output)?.fields ?? []
  const items = fields.find((field) => field.json === SDK_PAGE_ITEMS)
  const more = fields.find((field) => field.json === SDK_PAGE_MORE)
  const next = fields.find((field) => field.json === SDK_PAGE_NEXT)
  if (!items?.type.item || items.type.kind !== SDK_GO_KINDS.SLICE || !more) {
    throw new Error(`${method.name} takes a limit, but its answer has no ${SDK_PAGE_ITEMS} and ${SDK_PAGE_MORE}`)
  }
  const item = goTypeText(items.type.item, '')
  const parts = [
    `name: ${goString(goListName(method))}`,
    `items: page.${items.name}`,
    `more: page.${more.name}`,
    ...(next ? [`next: page.${next.name}`] : []),
  ]
  return [
    `func (page *${output}) listPage() listPage[${item}] {`,
    `${SDK_GO_INDENT}return listPage[${item}]{${parts.join(', ')}}`,
    '}',
  ]
}

const typesFile = (model: SdkModel): string => {
  const names = new Set<string>()
  const blocks = model.methods.flatMap((method) => {
    const types = goMethodTypes(method)
    return [
      ...types.structs.map((entry) => {
        claimed(names, entry.name)
        return structLines(entry).join('\n')
      }),
      ...types.aliases.map((alias) => {
        claimed(names, alias.name)
        return `type ${alias.name} = ${goTypeText(alias.type, '')}`
      }),
      ...(sdkListFields(method).length > 0 ? [listPageLines(method, types).join('\n')] : []),
    ]
  })
  return [fileHead(), blocks.join('\n\n'), ''].join('\n')
}

const methodLines = (method: SdkMethodModel, resource: string): string[] => {
  const types = goMethodTypes(method)
  const call = goCallName(method.call)
  const input = types.input ? goTypeText(inputParam(types.input), '') : null
  const output = goTypeText(types.output, '')
  const params = [
    ...SDK_GO_CONTEXT_PARAMS,
    ...(method.idFirst ? SDK_GO_ID_PARAMS : []),
    ...(input ? [`${SDK_GO_INPUT_ARG} ${input}`] : []),
  ]
  const args = [
    SDK_GO_CONTEXT,
    `r.${SDK_GO_CLIENT}`,
    goString(`${resource}.${call}`),
    goString(method.verb),
    goString(method.path),
    method.idFirst ? SDK_GO_ID_ARG : SDK_GO_NIL,
    input ? SDK_GO_INPUT_ARG : SDK_GO_NIL,
  ]
  return [
    `func (r *${resource}) ${call}(${params.join(', ')}) (*${output}, error) {`,
    `${SDK_GO_INDENT}return call[${output}](${args.join(', ')})`,
    '}',
  ]
}

const resourcesFile = (model: SdkModel): string => {
  const resources = model.namespaces.map((namespace) => goResourceName(namespace.name))
  const width = Math.max(...resources.map((resource) => resource.length)) + 1
  const client = [
    'type Client struct {',
    `${SDK_GO_INDENT}settings *settings`,
    '',
    ...resources.map((resource) => `${SDK_GO_INDENT}${resource.padEnd(width)}*${resource}`),
    '}',
  ].join('\n')
  const constructor = [
    'func newClient(config *settings) *Client {',
    `${SDK_GO_INDENT}${SDK_GO_CLIENT} := &Client{settings: config}`,
    ...resources.map(
      (resource) => `${SDK_GO_INDENT}${SDK_GO_CLIENT}.${resource} = &${resource}{${SDK_GO_CLIENT}: ${SDK_GO_CLIENT}}`,
    ),
    `${SDK_GO_INDENT}return ${SDK_GO_CLIENT}`,
    '}',
  ].join('\n')
  const groups = model.namespaces.flatMap((namespace) => {
    const resource = goResourceName(namespace.name)
    return [
      `type ${resource} struct{ ${SDK_GO_CLIENT} *Client }`,
      ...namespace.methods.map((method) => methodLines(method, resource).join('\n')),
    ]
  })
  return [fileHead(), 'import "context"', '', [client, constructor, ...groups].join('\n\n'), ''].join(
    '\n',
  )
}

const constantBlock = (constants: SdkGoConstant[]): string => {
  const width = Math.max(...constants.map((constant) => constant.name.length)) + 1
  return [
    'const (',
    ...constants.map((constant) => `${SDK_GO_INDENT}${constant.name.padEnd(width)}= ${constant.value}`),
    ')',
  ].join('\n')
}

const duration = (milliseconds: number): string =>
  milliseconds % OPENSEND_MS_PER_SECOND === 0
    ? `${milliseconds / OPENSEND_MS_PER_SECOND} * time.Second`
    : `${milliseconds} * time.Millisecond`

const messageConstant = (name: string, text: string): SdkGoConstant => ({
  name: `${SDK_GO_MESSAGE_PREFIX}${name}`,
  value: goString(text),
})

const codeConstants = (): SdkGoConstant[] =>
  Object.entries(OPENSEND_ERROR_CODES).map(([key, code]) => ({
    name: `${SDK_GO_CODE_PREFIX}${goName(key.toLowerCase())}`,
    value: goString(String(code)),
  }))

const goList = (items: string[]): string => `{${items.join(', ')}}`

const variableBlock = (model: SdkModel): string => {
  const variables: SdkGoConstant[] = [
    {
      name: 'retryStatuses',
      value: `map[int]bool${goList(OPENSEND_RETRY_STATUSES.map((status) => `${status}: true`))}`,
    },
    {
      name: 'safeVerbs',
      value: `map[string]bool${goList(OPENSEND_SAFE_VERBS.map((verb) => `${goString(verb)}: true`))}`,
    },
  ]
  const width = Math.max(...variables.map((variable) => variable.name.length)) + 1
  const lists = sdkLists(model).map((method): [string, string] => [
    `${goString(goListName(method))}:`,
    goList(sdkListFields(method).map(goString)),
  ])
  const keyWidth = Math.max(...lists.map(([key]) => key.length))
  return [
    'var (',
    ...variables.map((variable) => `${SDK_GO_INDENT}${variable.name.padEnd(width)}= ${variable.value}`),
    ')',
    '',
    'var listFields = map[string][]string{',
    ...lists.map(([key, value]) => `${SDK_GO_INDENT}${key.padEnd(keyWidth)} ${value},`),
    '}',
  ].join('\n')
}

const constantsFile = (model: SdkModel): string => {
  const exported: SdkGoConstant[] = [
    { name: 'Version', value: goString(SDK_GO_VERSION) },
    { name: 'SignatureHeader', value: goString(DASHBOARD_WEBHOOK_SIGNATURE_HEADER) },
  ]
  const settings: SdkGoConstant[] = [
    { name: 'packageName', value: goString(PRODUCT_GO_PACKAGE) },
    { name: 'userAgent', value: goString(SDK_GO_AGENT) },
    { name: 'defaultBaseURL', value: goString(PRODUCT_API_URL) },
    { name: 'apiKeyEnv', value: goString(OPENSEND_KEY_ENV) },
    { name: 'baseURLEnv', value: goString(OPENSEND_URL_ENV) },
    { name: 'requestIDHeader', value: goString(OPENSEND_REQUEST_ID_HEADER) },
    { name: 'defaultTimeout', value: duration(OPENSEND_TIMEOUT_MS) },
    { name: 'maxTimeout', value: duration(OPENSEND_TIMEOUT_MAX) },
    { name: 'defaultTolerance', value: duration(OPENSEND_SIGNATURE_TOLERANCE_S * OPENSEND_MS_PER_SECOND) },
    { name: 'retriesMax', value: String(OPENSEND_RETRIES_MAX) },
    { name: 'retryBase', value: duration(OPENSEND_RETRY_BASE_MS) },
    { name: 'retryWaitMax', value: duration(OPENSEND_RETRY_WAIT_MAX_MS) },
    { name: 'retryAfterHeader', value: goString(OPENSEND_RETRY_AFTER_HEADER) },
    { name: 'rateLimited', value: String(OPENSEND_RATE_LIMITED) },
    { name: 'pageLimit', value: String(OPENSEND_PAGE_LIMIT) },
  ]
  const messages: SdkGoConstant[] = [
    messageConstant('Network', OPENSEND_NETWORK_MESSAGE),
    messageConstant('Timeout', OPENSEND_TIMEOUT_MESSAGE),
    messageConstant('Unexpected', OPENSEND_UNEXPECTED_MESSAGE),
    messageConstant('Aborted', OPENSEND_ABORTED_MESSAGE),
    messageConstant('InvalidAddress', OPENSEND_INVALID_ADDRESS),
    messageConstant('InvalidKey', OPENSEND_INVALID_KEY),
    messageConstant('Browser', OPENSEND_BROWSER_REFUSED),
    messageConstant('NoSecret', OPENSEND_SIGNATURE_NO_SECRET),
    messageConstant('SignatureMissing', OPENSEND_SIGNATURE_MISSING),
    messageConstant('SignatureOld', OPENSEND_SIGNATURE_OLD),
    messageConstant('SignatureWrong', OPENSEND_SIGNATURE_WRONG),
    messageConstant('SignatureBody', OPENSEND_SIGNATURE_BODY),
  ]
  return [
    fileHead(),
    'import "time"',
    '',
    [exported, settings, codeConstants(), messages].map(constantBlock).join('\n\n'),
    '',
    variableBlock(model),
    '',
  ].join('\n')
}

const moduleFile = (): string => `module ${PRODUCT_GO_MODULE}\n\ngo ${SDK_GO_FLOOR}\n`

const goKeyPads = (entries: SdkGoEntry[]): string[] => {
  const sizes = entries.map((entry) => (entry.value.includes('\n') ? 0 : entry.key.length))
  const sections: number[] = []
  let section = 0
  let lnsum = 0
  let count = 0
  sizes.forEach((size, place) => {
    const previous = place > 0 ? (sizes[place - 1] ?? 0) : 0
    let broken = true
    if (previous > 0 && size > 0) {
      if (count === 0 || (previous <= SDK_GO_ALIGN_SMALL && size <= SDK_GO_ALIGN_SMALL)) broken = false
      else {
        const ratio = size / Math.exp(lnsum / count)
        broken = SDK_GO_ALIGN_RATIO * ratio <= 1 || SDK_GO_ALIGN_RATIO <= ratio
      }
    }
    if (place > 0 && broken) {
      section += 1
      lnsum = 0
      count = 0
    }
    sections.push(section)
    if (size > 0) {
      lnsum += Math.log(size)
      count += 1
    }
  })
  const widths = new Map<number, number>()
  sizes.forEach((size, place) => {
    const at = sections[place] ?? 0
    if (size > 0) widths.set(at, Math.max(widths.get(at) ?? 0, size + 1))
  })
  return sizes.map((size, place) =>
    size > 0 && entries.length > 1 ? ' '.repeat((widths.get(sections[place] ?? 0) ?? 0) - size) : ' ',
  )
}

const composite = (head: string, entries: SdkGoEntry[], indent: string, inline: boolean): string => {
  if (entries.length === 0) return `${head}}`
  const flat = `${head}${entries.map((entry) => (entry.key ? `${entry.key}: ${entry.value}` : entry.value)).join(', ')}}`
  if (inline && !flat.includes('\n') && flat.length <= DASHBOARD_DOCS_INLINE_MAX) return flat
  const inner = `${indent}${SDK_GO_INDENT}`
  const pads = goKeyPads(entries)
  const lines = entries.map((entry, place) =>
    entry.key ? `${inner}${entry.key}:${pads[place] ?? ' '}${entry.value},` : `${inner}${entry.value},`,
  )
  return `${head}\n${lines.join('\n')}\n${indent}}`
}

const isSimple = (value: unknown): boolean => value === null || typeof value !== 'object'

const goNumber = (value: unknown, where: string): string => {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`${where}: ${JSON.stringify(value)} is not a number Go can write`)
  }
  return JSON.stringify(value)
}

const anyText = (value: unknown, indent: string, where: string): string => {
  if (value === null) return SDK_GO_NIL
  if (typeof value === 'string') return goString(value)
  if (typeof value === 'number') return goNumber(value, where)
  if (typeof value === 'boolean') return String(value)
  const inner = `${indent}${SDK_GO_INDENT}`
  if (Array.isArray(value)) {
    const head = value.every((item) => typeof item === 'string')
      ? `[]${SDK_GO_SCALARS.STRING}{`
      : `[]${SDK_GO_ANY}{`
    const entries = value.map((item) => ({ key: '', value: anyText(item, inner, where) }))
    return composite(head, entries, indent, value.every(isSimple))
  }
  if (isRecord(value)) {
    const entries = Object.entries(value).map(([key, held]) => ({
      key: goString(key),
      value: anyText(held, inner, `${where}.${key}`),
    }))
    return composite(`map[string]${SDK_GO_ANY}{`, entries, indent, false)
  }
  throw new Error(`${where}: Go cannot write ${String(value)}`)
}

const scalarText = (value: unknown, name: string, where: string): string => {
  if (name === SDK_GO_SCALARS.STRING && typeof value === 'string') return goString(value)
  if (name === SDK_GO_SCALARS.BOOL && typeof value === 'boolean') return String(value)
  if (name === SDK_GO_SCALARS.INT && Number.isInteger(value)) return goNumber(value, where)
  if (name === SDK_GO_SCALARS.FLOAT && typeof value === 'number') return goNumber(value, where)
  throw new Error(`${where}: the sample gives ${JSON.stringify(value)} where Go takes ${name}`)
}

const valueText = (
  value: unknown,
  type: SdkGoType,
  indent: string,
  elided: boolean,
  structs: Map<string, SdkGoStruct>,
  where: string,
): string => {
  const item = type.item ?? anyType()
  const inner = `${indent}${SDK_GO_INDENT}`
  if (type.kind === SDK_GO_KINDS.NAMED) return valueText(value, item, indent, elided, structs, where)
  if (type.kind === SDK_GO_KINDS.SCALAR) return scalarText(value, type.name, where)
  if (type.kind === SDK_GO_KINDS.ANY) return anyText(value, indent, where)
  if (type.kind === SDK_GO_KINDS.NULLABLE) {
    const named = goTypeText(item, SDK_GO_QUALIFIER)
    if (value === null) return `${SDK_GO_QUALIFIER}${SDK_GO_NULL}[${named}]()`
    const explicit =
      item.kind === SDK_GO_KINDS.ANY ||
      (item.kind === SDK_GO_KINDS.SCALAR && !SDK_GO_INFERRED.includes(item.name))
    const argument = valueText(value, item, indent, false, structs, where)
    return `${SDK_GO_QUALIFIER}${SDK_GO_NEW_NULLABLE}${explicit ? `[${named}]` : ''}(${argument})`
  }
  if (value === null) return SDK_GO_NIL
  if (type.kind === SDK_GO_KINDS.POINTER) {
    if (item.kind === SDK_GO_KINDS.SCALAR) {
      return `${SDK_GO_QUALIFIER}${SDK_GO_POINTER_HELPERS[item.name]}(${scalarText(value, item.name, where)})`
    }
    const literal = valueText(value, item, indent, elided, structs, where)
    return elided ? literal : `&${literal}`
  }
  const head = elided ? '{' : `${goTypeText(type, SDK_GO_QUALIFIER)}{`
  if (type.kind === SDK_GO_KINDS.SLICE && Array.isArray(value)) {
    const entries = value.map((held, place) => ({
      key: '',
      value: valueText(held, item, inner, true, structs, `${where}[${place}]`),
    }))
    return composite(head, entries, indent, value.every(isSimple))
  }
  if (type.kind === SDK_GO_KINDS.MAP && isRecord(value)) {
    const entries = Object.entries(value).map(([key, held]) => ({
      key: goString(key),
      value: valueText(held, item, inner, true, structs, `${where}.${key}`),
    }))
    return composite(head, entries, indent, false)
  }
  const entry = structs.get(type.name)
  if (type.kind === SDK_GO_KINDS.STRUCT && entry && isRecord(value)) {
    const entries = Object.entries(value).map(([key, held]) => {
      const field = entry.fields.find((candidate) => candidate.json === key)
      if (!field) throw new Error(`${where}: ${entry.name} has no field for ${key}`)
      return { key: field.name, value: valueText(held, field.type, inner, false, structs, `${where}.${key}`) }
    })
    return composite(head, entries, indent, false)
  }
  throw new Error(`${where}: the sample gives ${JSON.stringify(value)} where Go takes ${goTypeText(type, SDK_GO_QUALIFIER)}`)
}

export const goExample = (method: SdkMethodModel): string => {
  const types = goMethodTypes(method)
  const structs = new Map(types.structs.map((entry) => [entry.name, entry]))
  const { [SDK_ID_FIELD]: id, ...rest } = method.sample
  const input = method.idFirst ? rest : method.sample
  const args = [
    SDK_GO_CONTEXT,
    ...(method.idFirst ? [goString(typeof id === 'string' ? id : '')] : []),
    ...(types.input
      ? [
          Object.keys(input).length > 0
            ? valueText(input, inputParam(types.input), '', false, structs, method.name)
            : SDK_GO_NIL,
        ]
      : []),
  ]
  const call = `${SDK_GO_CLIENT}.${goResourceName(method.namespace)}.${goCallName(method.call)}`
  return `${SDK_GO_RESULT}, err := ${call}(${args.join(', ')})`
}

const goFiles = (model: SdkModel): SdkFile[] => [
  { path: `${SDK_GO_ROOT}/${SDK_GO_FILES.MODULE}`, content: moduleFile() },
  { path: `${SDK_GO_ROOT}/${SDK_GO_FILES.CONSTANTS}`, content: constantsFile(model) },
  { path: `${SDK_GO_ROOT}/${SDK_GO_FILES.RESOURCES}`, content: resourcesFile(model) },
  { path: `${SDK_GO_ROOT}/${SDK_GO_FILES.TYPES}`, content: typesFile(model) },
]

const goFacts = (): DashboardDocsLanguageFacts => ({
  package: PRODUCT_GO_MODULE,
  module: PRODUCT_GO_PACKAGE,
  version: SDK_GO_VERSION,
  floor: SDK_GO_FLOOR,
  keyEnv: OPENSEND_KEY_ENV,
  urlEnv: OPENSEND_URL_ENV,
  timeoutSeconds: OPENSEND_TIMEOUT_MS / OPENSEND_MS_PER_SECOND,
  toleranceSeconds: OPENSEND_SIGNATURE_TOLERANCE_S,
  signatureHeader: DASHBOARD_WEBHOOK_SIGNATURE_HEADER,
  codes: valuesOf(OPENSEND_ERROR_CODES).map((code) => ({
    code,
    message: SDK_GO_CODE_DETAILS[code] ?? DASHBOARD_DOCS_SDK_CODES[code],
  })),
})

export const goLanguage: SdkLanguage = {
  id: SDK_LANGUAGE_IDS.GO,
  root: SDK_GO_ROOT,
  files: goFiles,
  example: goExample,
  facts: goFacts,
}

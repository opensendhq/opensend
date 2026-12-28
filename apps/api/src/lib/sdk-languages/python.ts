import { DASHBOARD_CAMEL_HUMP } from '#api/constants/dashboard'
import {
  DASHBOARD_DOCS_INLINE_MAX,
  DASHBOARD_DOCS_SDK_CODES,
} from '#api/constants/dashboard-docs'
import { DASHBOARD_SDK_TYPE_WORD } from '#api/constants/dashboard-sdk'
import { DASHBOARD_WEBHOOK_SIGNATURE_HEADER } from '#api/constants/dashboard-webhooks'
import { openApiPath } from '#api/constants/paths'
import {
  PRODUCT_API_URL,
  PRODUCT_CLASS,
  PRODUCT_NAME,
  PRODUCT_PYPI_PACKAGE,
  PRODUCT_PYTHON_MODULE,
  PRODUCT_SLUG,
} from '#api/constants/product-config'
import type { DashboardDocsLanguageFacts } from '#api/types/interfaces/dashboard-docs'
import {
  SDK_ID_FIELD,
  SDK_LANGUAGE_IDS,
  SDK_LINE_BREAK,
  SDK_SHAPE_KINDS,
  SDK_SPACES,
} from '#api/constants/sdk-languages'
import {
  SDK_PYTHON_AGENT,
  SDK_PYTHON_ANY,
  SDK_PYTHON_BACKSLASH,
  SDK_PYTHON_CODE_DETAILS,
  SDK_PYTHON_CONSTANTS_DOC,
  SDK_PYTHON_DOC_ESCAPED_QUOTES,
  SDK_PYTHON_DOC_QUOTES,
  SDK_PYTHON_ESCAPED_BACKSLASH,
  SDK_PYTHON_FILES,
  SDK_PYTHON_FLOOR,
  SDK_PYTHON_FREE_OBJECT,
  SDK_PYTHON_EXPORTS,
  SDK_PYTHON_ID_PARAMS,
  SDK_PYTHON_IDEMPOTENT_ARGS,
  SDK_PYTHON_IDEMPOTENT_PARAMS,
  SDK_PYTHON_POSITIONAL_END,
  SDK_PYTHON_QUOTES,
  SDK_PYTHON_TOTAL_FALSE,
  SDK_PYTHON_IDENTIFIER,
  SDK_PYTHON_INDENT,
  SDK_PYTHON_KEYWORDS,
  SDK_PYTHON_NONE,
  SDK_PYTHON_PACKAGE_ROOT,
  SDK_PYTHON_RESOURCES_DOC,
  SDK_PYTHON_RESOURCES_HEAD,
  SDK_PYTHON_ROOT,
  SDK_PYTHON_SCALARS,
  SDK_PYTHON_STRINGS,
  SDK_PYTHON_TYPES_DOC,
  SDK_PYTHON_TYPING,
  SDK_PYTHON_VERSION,
  SDK_PYTHON_WIDTH,
  SDK_PYTHON_WORDS,
} from '#api/constants/sdk-python'
import { sdkListFields, sdkLists, sdkShape } from '#api/lib/sdk-languages/model'
import type {
  SdkFile,
  SdkLanguage,
  SdkMethodModel,
  SdkModel,
  SdkPythonClass,
  SdkPythonField,
  SdkPythonSignature,
  SdkPythonTypes,
  SdkShape,
} from '#api/types/interfaces/sdk-languages'
import type { SdkLiteral } from '#api/types/types/sdk-languages'
import {
  OPENSEND_BROWSER_REFUSED,
  OPENSEND_ERROR_CODES,
  OPENSEND_IDEMPOTENCY_HEADER,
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
  OPENSEND_TIMEOUT_MESSAGE,
  OPENSEND_TIMEOUT_MS,
  OPENSEND_UNEXPECTED_MESSAGE,
  OPENSEND_URL_ENV,
} from '@open-send/sdk/constants/client'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const pascal = (text: string): string =>
  text.replace(DASHBOARD_SDK_TYPE_WORD, (_word, _gap, letter: string) => letter.toUpperCase())

export const pythonName = (name: string): string => {
  const snake = name.replace(DASHBOARD_CAMEL_HUMP, '_$1').toLowerCase()
  return SDK_PYTHON_KEYWORDS.includes(snake) ? `${snake}_` : snake
}

export const pythonCallName = (method: SdkMethodModel): string =>
  `${pythonName(method.namespace)}.${pythonName(method.call)}`

const pythonString = (text: string): string => JSON.stringify(text)

const pythonLiteral = (value: SdkLiteral): string => {
  if (value === null) return SDK_PYTHON_NONE
  if (value === true) return 'True'
  if (value === false) return 'False'
  return typeof value === 'string' ? pythonString(value) : JSON.stringify(value)
}

const wrapped = (text: string, width: number): string[] => {
  const lines: string[] = []
  for (const paragraph of text.split(SDK_LINE_BREAK)) {
    const words = paragraph.trim().split(SDK_SPACES).filter(Boolean)
    if (words.length === 0) {
      lines.push('')
      continue
    }
    let line = ''
    for (const word of words) {
      if (line && line.length + word.length + 1 > width) {
        lines.push(line)
        line = word
      } else line = line ? `${line} ${word}` : word
    }
    lines.push(line)
  }
  return lines
}

export const pythonDocstring = (text: string, indent: string): string[] => {
  const escaped = text
    .trim()
    .replace(SDK_PYTHON_BACKSLASH, SDK_PYTHON_ESCAPED_BACKSLASH)
    .replace(SDK_PYTHON_DOC_QUOTES, SDK_PYTHON_DOC_ESCAPED_QUOTES)
  if (!escaped) return []
  const body = wrapped(escaped, SDK_PYTHON_WIDTH - indent.length - SDK_PYTHON_QUOTES.length)
  const [first = '', ...rest] = body
  const single =
    rest.length === 0 &&
    indent.length + first.length + SDK_PYTHON_QUOTES.length * 2 <= SDK_PYTHON_WIDTH
  if (single && !first.endsWith('"')) {
    return [`${indent}${SDK_PYTHON_QUOTES}${first}${SDK_PYTHON_QUOTES}`]
  }
  return [
    `${indent}${SDK_PYTHON_QUOTES}${first}`,
    ...rest.map((line) => (line ? `${indent}${line}` : '')),
    `${indent}${SDK_PYTHON_QUOTES}`,
  ]
}

const literalAnnotation = (values: SdkLiteral[]): string => {
  const kept = values.filter((value) => value !== null)
  return [
    ...(kept.length > 0 ? [`Literal[${kept.map(pythonLiteral).join(', ')}]`] : []),
    ...(values.includes(null) ? [SDK_PYTHON_NONE] : []),
  ].join(' | ')
}

const typesState = (model: SdkModel): SdkPythonTypes => ({
  lines: [],
  bodies: new Map(),
  names: new Set(model.methods.flatMap((method) => Object.values(pythonTypeNames(method)))),
})

const freeName = (hint: string, types: SdkPythonTypes): string => {
  let name = hint
  let count = 1
  while (types.names.has(name)) {
    count += 1
    name = `${hint}${count}`
  }
  return name
}

const annotationOf = (shape: SdkShape, hint: string, types: SdkPythonTypes): string => {
  const scalar = SDK_PYTHON_SCALARS[shape.kind]
  if (scalar) return scalar
  if (shape.kind === SDK_SHAPE_KINDS.LITERAL) return literalAnnotation(shape.values)
  const item = shape.item ?? sdkShape(SDK_SHAPE_KINDS.ANY)
  if (shape.kind === SDK_SHAPE_KINDS.LIST) return `list[${annotationOf(item, hint, types)}]`
  if (shape.kind === SDK_SHAPE_KINDS.MAP) {
    const keys = shape.keys.length > 0 ? `Literal[${shape.keys.map(pythonString).join(', ')}]` : 'str'
    return `dict[${keys}, ${annotationOf(item, `${hint}Value`, types)}]`
  }
  if (shape.kind === SDK_SHAPE_KINDS.UNION) {
    const objects = shape.members.filter((member) => member.kind === SDK_SHAPE_KINDS.OBJECT)
    const parts = shape.members.map((member) => {
      const place = objects.indexOf(member)
      return annotationOf(member, objects.length > 1 && place >= 0 ? `${hint}${place + 1}` : hint, types)
    })
    const unique = [...new Set(parts)]
    return unique.includes(SDK_PYTHON_ANY) ? SDK_PYTHON_ANY : unique.join(' | ')
  }
  return shape.fields.length === 0 ? SDK_PYTHON_FREE_OBJECT : classOf(shape, hint, null, types)
}

const isFunctional = (entry: SdkPythonClass): boolean => {
  const words = new Set(
    entry.fields.flatMap(
      (field) => field.annotation.replace(SDK_PYTHON_STRINGS, '').match(SDK_PYTHON_WORDS) ?? [],
    ),
  )
  return entry.fields.some(
    (field) =>
      !SDK_PYTHON_IDENTIFIER.test(field.key) ||
      SDK_PYTHON_KEYWORDS.includes(field.key) ||
      words.has(field.key),
  )
}

const classLines = (entry: SdkPythonClass): string[] => {
  const required = entry.fields.filter((field) => field.required).length
  const total = required * 2 >= entry.fields.length
  const annotated = (field: SdkPythonField): string =>
    field.required === total
      ? field.annotation
      : `${total ? 'NotRequired' : 'Required'}[${field.annotation}]`
  if (isFunctional(entry)) {
    const notes = entry.fields
      .filter((field) => field.description)
      .map((field) => `\`${field.key}\`: ${field.description}`)
    return [
      `${entry.name} = TypedDict(`,
      `${SDK_PYTHON_INDENT}${pythonString(entry.name)},`,
      `${SDK_PYTHON_INDENT}{`,
      ...entry.fields.map(
        (field) => `${SDK_PYTHON_INDENT}${SDK_PYTHON_INDENT}${pythonString(field.key)}: ${annotated(field)},`,
      ),
      `${SDK_PYTHON_INDENT}},`,
      ...(total ? [] : SDK_PYTHON_TOTAL_FALSE),
      ')',
      ...pythonDocstring([entry.description, ...notes].filter(Boolean).join('\n\n'), ''),
    ]
  }
  const doc = pythonDocstring(entry.description, SDK_PYTHON_INDENT)
  return [
    `class ${entry.name}(TypedDict${total ? '' : ', total=False'}):`,
    ...(doc.length > 0 ? [...doc, ''] : []),
    ...entry.fields.flatMap((field) => [
      `${SDK_PYTHON_INDENT}${field.key}: ${annotated(field)}`,
      ...pythonDocstring(field.description, SDK_PYTHON_INDENT),
    ]),
  ]
}

const classOf = (
  shape: SdkShape,
  hint: string,
  doc: string | null,
  types: SdkPythonTypes,
): string => {
  const fields: SdkPythonField[] = shape.fields.map((field) => ({
    key: field.name,
    annotation: annotationOf(field.shape, `${hint}${pascal(field.name)}`, types),
    required: field.required,
    description: field.description,
  }))
  const body = JSON.stringify([shape.description, fields])
  const known = types.bodies.get(body)
  if (known) return known
  const name = doc === null ? freeName(hint, types) : hint
  types.names.add(name)
  types.bodies.set(body, name)
  types.lines.push('', '', ...classLines({ name, description: doc ?? shape.description, fields }))
  return name
}

const namedType = (shape: SdkShape, name: string, doc: string, types: SdkPythonTypes): void => {
  if (shape.kind === SDK_SHAPE_KINDS.OBJECT && shape.fields.length > 0) {
    const made = classOf(shape, name, doc, types)
    if (made !== name) types.lines.push('', '', `${name} = ${made}`, ...pythonDocstring(doc, ''))
    return
  }
  types.lines.push('', '', `${name} = ${annotationOf(shape, name, types)}`, ...pythonDocstring(doc, ''))
}

export const pythonTypeNames = (method: SdkMethodModel): Record<string, string> => {
  const base = `${pascal(method.namespace)}${pascal(method.call)}`
  return {
    ...(method.rest.fields.length > 0 ? { input: `${base}Input` } : {}),
    output: `${base}Output`,
  }
}

const typesFile = (model: SdkModel): string => {
  const types = typesState(model)
  for (const method of model.methods) {
    const names = pythonTypeNames(method)
    const call = pythonCallName(method)
    if (names.input) {
      namedType(
        method.rest,
        names.input,
        method.idFirst ? `What ${call} takes after the id.` : `What ${call} takes.`,
        types,
      )
    }
    namedType(method.output, names.output ?? '', `What ${call} answers with.`, types)
  }
  const body = types.lines.join('\n')
  const used = SDK_PYTHON_TYPING.filter((name) => new RegExp(`\\b${name}\\b`).test(body))
  return [
    ...pythonDocstring(SDK_PYTHON_TYPES_DOC, ''),
    '',
    `from typing import ${used.join(', ')}`,
    body,
    '',
  ].join('\n')
}

const isRequired = (shape: SdkShape): boolean => shape.fields.some((field) => field.required)

const signatureOf = (method: SdkMethodModel): SdkPythonSignature => {
  const names = pythonTypeNames(method)
  const input = names.input
    ? isRequired(method.rest)
      ? [`input: ${names.input}`]
      : [`input: ${names.input} | None = None`]
    : []
  const positional = [...(method.idFirst ? SDK_PYTHON_ID_PARAMS : []), ...input]
  return {
    params: [
      'self',
      ...positional,
      ...(positional.length > 0 ? SDK_PYTHON_POSITIONAL_END : []),
      ...(method.idempotent ? SDK_PYTHON_IDEMPOTENT_PARAMS : []),
    ],
    args: [
      pythonString(pythonCallName(method)),
      pythonString(method.verb),
      pythonString(method.path),
      method.idFirst ? 'id' : SDK_PYTHON_NONE,
      names.input ? 'input' : SDK_PYTHON_NONE,
      ...(method.idempotent ? SDK_PYTHON_IDEMPOTENT_ARGS : []),
    ].join(', '),
    output: names.output ?? '',
  }
}

const methodDoc = (method: SdkMethodModel): string =>
  [
    `${method.title}.`,
    method.description,
    `Calls \`${method.verb} ${openApiPath(method.path)}\`.`,
    `See ${method.sdkDocs}`,
  ].join('\n\n')

const methodLines = (method: SdkMethodModel): string[] => {
  const signature = signatureOf(method)
  const outer = SDK_PYTHON_INDENT
  const inner = `${outer}${SDK_PYTHON_INDENT}`
  const head = `${outer}def ${pythonName(method.call)}(${signature.params.join(', ')}) -> ${signature.output}:`
  const call = `${inner}return self._call(${signature.args})`
  return [
    ...(head.length <= SDK_PYTHON_WIDTH
      ? [head]
      : [
          `${outer}def ${pythonName(method.call)}(`,
          ...signature.params.map((param) => `${inner}${param},`),
          `${outer}) -> ${signature.output}:`,
        ]),
    ...pythonDocstring(methodDoc(method), inner),
    ...(call.length <= SDK_PYTHON_WIDTH
      ? [call]
      : [
          `${inner}return self._call(`,
          ...signature.args.split(', ').map((arg) => `${inner}${SDK_PYTHON_INDENT}${arg},`),
          `${inner})`,
        ]),
  ]
}

const namespaceTitle = (title: string, summary: string): string => `${title}: ${summary}`

const resourcesFile = (model: SdkModel): string => {
  const typeNames = [
    ...new Set(model.methods.flatMap((method) => Object.values(pythonTypeNames(method)))),
  ].sort()
  const classes = model.namespaces.flatMap((namespace) => [
    '',
    '',
    `class ${pascal(namespace.name)}(Resource):`,
    ...pythonDocstring(namespaceTitle(namespace.title, namespace.summary), SDK_PYTHON_INDENT),
    ...namespace.methods.flatMap((method) => ['', ...methodLines(method)]),
  ])
  const client = [
    '',
    '',
    `class ${PRODUCT_CLASS}(Client):`,
    ...pythonDocstring(
      `The ${PRODUCT_NAME} API.\n\nMade with no arguments, it reads the key from \`${OPENSEND_KEY_ENV}\` and the address from \`${OPENSEND_URL_ENV}\`, and calls ${PRODUCT_API_URL} when that is empty. Every resource of the API is an attribute, and every method of a resource is one call.`,
      SDK_PYTHON_INDENT,
    ),
    ...model.namespaces.flatMap((namespace) => [
      '',
      `${SDK_PYTHON_INDENT}@cached_property`,
      `${SDK_PYTHON_INDENT}def ${pythonName(namespace.name)}(self) -> ${pascal(namespace.name)}:`,
      ...pythonDocstring(
        namespaceTitle(namespace.title, namespace.summary),
        `${SDK_PYTHON_INDENT}${SDK_PYTHON_INDENT}`,
      ),
      `${SDK_PYTHON_INDENT}${SDK_PYTHON_INDENT}return ${pascal(namespace.name)}(self)`,
    ]),
  ]
  return [
    ...pythonDocstring(SDK_PYTHON_RESOURCES_DOC, ''),
    '',
    ...SDK_PYTHON_RESOURCES_HEAD,
    ...typeNames.map((name) => `${SDK_PYTHON_INDENT}${SDK_PYTHON_INDENT}${name},`),
    `${SDK_PYTHON_INDENT})`,
    ...classes,
    ...client,
    '',
  ].join('\n')
}

const pythonCodes = (): [string, string][] =>
  Object.entries(OPENSEND_ERROR_CODES).filter(
    ([, code]) => code !== OPENSEND_ERROR_CODES.ABORTED,
  )

const pythonTuple = (items: string[]): string =>
  items.length === 1 ? `(${items[0]},)` : `(${items.join(', ')})`

const listsLines = (model: SdkModel): string[] => [
  'LISTS = {',
  ...sdkLists(model).map(
    (method) =>
      `${SDK_PYTHON_INDENT}${pythonString(pythonCallName(method))}: ${pythonTuple(sdkListFields(method).map(pythonString))},`,
  ),
  '}',
]

const constantsFile = (model: SdkModel): string =>
  [
    ...pythonDocstring(SDK_PYTHON_CONSTANTS_DOC, ''),
    '',
    `NAME = ${pythonString(PRODUCT_NAME)}`,
    `VERSION = ${pythonString(SDK_PYTHON_VERSION)}`,
    `AGENT = ${pythonString(SDK_PYTHON_AGENT)}`,
    `DEFAULT_URL = ${pythonString(PRODUCT_API_URL)}`,
    `KEY_ENV = ${pythonString(OPENSEND_KEY_ENV)}`,
    `URL_ENV = ${pythonString(OPENSEND_URL_ENV)}`,
    `SIGNATURE_HEADER = ${pythonString(DASHBOARD_WEBHOOK_SIGNATURE_HEADER)}`,
    `REQUEST_ID_HEADER = ${pythonString(OPENSEND_REQUEST_ID_HEADER)}`,
    `IDEMPOTENCY_HEADER = ${pythonString(OPENSEND_IDEMPOTENCY_HEADER)}`,
    `TIMEOUT_SECONDS = ${OPENSEND_TIMEOUT_MS / OPENSEND_MS_PER_SECOND}`,
    `TOLERANCE_SECONDS = ${OPENSEND_SIGNATURE_TOLERANCE_S}`,
    `RETRIES_MAX = ${OPENSEND_RETRIES_MAX}`,
    `RETRY_BASE_SECONDS = ${OPENSEND_RETRY_BASE_MS / OPENSEND_MS_PER_SECOND}`,
    `RETRY_WAIT_MAX_SECONDS = ${OPENSEND_RETRY_WAIT_MAX_MS / OPENSEND_MS_PER_SECOND}`,
    `RETRY_AFTER_HEADER = ${pythonString(OPENSEND_RETRY_AFTER_HEADER)}`,
    `RETRY_STATUSES = ${pythonTuple(OPENSEND_RETRY_STATUSES.map(String))}`,
    `RATE_LIMITED = ${OPENSEND_RATE_LIMITED}`,
    `SAFE_VERBS = ${pythonTuple(OPENSEND_SAFE_VERBS.map(pythonString))}`,
    `PAGE_LIMIT = ${OPENSEND_PAGE_LIMIT}`,
    ...pythonCodes().map(([name, code]) => `${name}_CODE = ${pythonString(code)}`),
    `NETWORK_MESSAGE = ${pythonString(OPENSEND_NETWORK_MESSAGE)}`,
    `TIMEOUT_MESSAGE = ${pythonString(OPENSEND_TIMEOUT_MESSAGE)}`,
    `UNEXPECTED_MESSAGE = ${pythonString(OPENSEND_UNEXPECTED_MESSAGE)}`,
    `INVALID_ADDRESS_MESSAGE = ${pythonString(OPENSEND_INVALID_ADDRESS)}`,
    `INVALID_KEY_MESSAGE = ${pythonString(OPENSEND_INVALID_KEY)}`,
    `BROWSER_MESSAGE = ${pythonString(OPENSEND_BROWSER_REFUSED)}`,
    `NO_SECRET_MESSAGE = ${pythonString(OPENSEND_SIGNATURE_NO_SECRET)}`,
    `SIGNATURE_MISSING_MESSAGE = ${pythonString(OPENSEND_SIGNATURE_MISSING)}`,
    `SIGNATURE_OLD_MESSAGE = ${pythonString(OPENSEND_SIGNATURE_OLD)}`,
    `SIGNATURE_WRONG_MESSAGE = ${pythonString(OPENSEND_SIGNATURE_WRONG)}`,
    `SIGNATURE_BODY_MESSAGE = ${pythonString(OPENSEND_SIGNATURE_BODY)}`,
    ...listsLines(model),
    '',
  ].join('\n')

const initFile = (): string =>
  [
    ...pythonDocstring(
      `${PRODUCT_NAME} for Python.\n\nSend and receive email, and manage inboxes, broadcasts, contacts, templates, automations and webhooks, with one typed call for every method an API key may call.`,
      '',
    ),
    '',
    'from ._constants import SIGNATURE_HEADER, VERSION',
    `from ._errors import ${PRODUCT_CLASS}Error`,
    'from ._paging import each',
    `from ._resources import ${PRODUCT_CLASS}`,
    'from ._webhooks import WebhookEvent, verify_webhook',
    '',
    '__version__ = VERSION',
    '',
    '__all__ = [',
    ...SDK_PYTHON_EXPORTS.map((name) => `${SDK_PYTHON_INDENT}${pythonString(name)},`),
    ']',
    '',
  ].join('\n')

const valueText = (value: unknown, indent: string): string => {
  const inner = `${indent}${SDK_PYTHON_INDENT}`
  if (Array.isArray(value)) {
    const parts = value.map((item) => valueText(item, inner))
    const flat = `[${parts.join(', ')}]`
    const simple = value.every((item) => item === null || typeof item !== 'object')
    if (simple && flat.length <= DASHBOARD_DOCS_INLINE_MAX) return flat
    return `[\n${parts.map((part) => `${inner}${part},`).join('\n')}\n${indent}]`
  }
  if (isRecord(value)) {
    const entries = Object.entries(value)
    if (entries.length === 0) return '{}'
    const lines = entries.map(([key, held]) => `${inner}${pythonString(key)}: ${valueText(held, inner)},`)
    return `{\n${lines.join('\n')}\n${indent}}`
  }
  return pythonLiteral(value as SdkLiteral)
}

export const pythonExample = (method: SdkMethodModel): string => {
  const { [SDK_ID_FIELD]: id, ...rest } = method.sample
  const named = method.idFirst && typeof id === 'string'
  const input = named ? rest : method.sample
  const args = [
    ...(named ? [pythonString(String(id))] : []),
    ...(Object.keys(input).length > 0 ? [valueText(input, '')] : []),
  ]
  return `${PRODUCT_SLUG}.${pythonCallName(method)}(${args.join(', ')})`
}

const pythonFiles = (model: SdkModel): SdkFile[] => [
  { path: `${SDK_PYTHON_PACKAGE_ROOT}/${SDK_PYTHON_FILES.INIT}`, content: initFile() },
  { path: `${SDK_PYTHON_PACKAGE_ROOT}/${SDK_PYTHON_FILES.CONSTANTS}`, content: constantsFile(model) },
  { path: `${SDK_PYTHON_PACKAGE_ROOT}/${SDK_PYTHON_FILES.RESOURCES}`, content: resourcesFile(model) },
  { path: `${SDK_PYTHON_PACKAGE_ROOT}/${SDK_PYTHON_FILES.TYPES}`, content: typesFile(model) },
]

const pythonFacts = (): DashboardDocsLanguageFacts => ({
  package: PRODUCT_PYPI_PACKAGE,
  module: PRODUCT_PYTHON_MODULE,
  version: SDK_PYTHON_VERSION,
  floor: SDK_PYTHON_FLOOR,
  keyEnv: OPENSEND_KEY_ENV,
  urlEnv: OPENSEND_URL_ENV,
  timeoutSeconds: OPENSEND_TIMEOUT_MS / OPENSEND_MS_PER_SECOND,
  toleranceSeconds: OPENSEND_SIGNATURE_TOLERANCE_S,
  signatureHeader: DASHBOARD_WEBHOOK_SIGNATURE_HEADER,
  codes: pythonCodes().map(([, code]) => ({
    code,
    message:
      SDK_PYTHON_CODE_DETAILS[code] ??
      DASHBOARD_DOCS_SDK_CODES[code as keyof typeof DASHBOARD_DOCS_SDK_CODES],
  })),
})

export const pythonLanguage: SdkLanguage = {
  id: SDK_LANGUAGE_IDS.PYTHON,
  root: SDK_PYTHON_ROOT,
  files: pythonFiles,
  example: pythonExample,
  facts: pythonFacts,
}

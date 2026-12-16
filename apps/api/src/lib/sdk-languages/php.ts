import {
  DASHBOARD_DOCS_INLINE_MAX,
  DASHBOARD_DOCS_SDK_CODES,
} from '#api/constants/dashboard-docs'
import { DASHBOARD_WEBHOOK_SIGNATURE_HEADER } from '#api/constants/dashboard-webhooks'
import {
  PRODUCT_API_URL,
  PRODUCT_NAME,
  PRODUCT_PACKAGIST_PACKAGE,
  PRODUCT_PHP_NAMESPACE,
  PRODUCT_SLUG,
} from '#api/constants/product-config'
import { SDK_ID_FIELD, SDK_LANGUAGE_IDS, SDK_SHAPE_KINDS } from '#api/constants/sdk-languages'
import {
  SDK_PHP_AGENT,
  SDK_PHP_ARRAY,
  SDK_PHP_BACKSPACE,
  SDK_PHP_BACKSPACE_MARK,
  SDK_PHP_BASE,
  SDK_PHP_BIND,
  SDK_PHP_CODE_DETAILS,
  SDK_PHP_EMPTY_OBJECT,
  SDK_PHP_ESCAPE,
  SDK_PHP_EXAMPLE_WIDTH,
  SDK_PHP_EXTENSION,
  SDK_PHP_FILES,
  SDK_PHP_FLOOR,
  SDK_PHP_ID_ARG,
  SDK_PHP_ID_PARAMS,
  SDK_PHP_IDEMPOTENT_ARGS,
  SDK_PHP_IDEMPOTENT_PARAMS,
  SDK_PHP_INDENT,
  SDK_PHP_INDENT_TWICE,
  SDK_PHP_INPUT_ARG,
  SDK_PHP_INPUT_PARAMS,
  SDK_PHP_INTERPOLATED,
  SDK_PHP_MIXED,
  SDK_PHP_NULL,
  SDK_PHP_OPEN,
  SDK_PHP_PLAIN,
  SDK_PHP_QUOTED,
  SDK_PHP_RESOURCES,
  SDK_PHP_ROOT,
  SDK_PHP_SEND,
  SDK_PHP_SENDER,
  SDK_PHP_SOURCE,
  SDK_PHP_STRICT,
  SDK_PHP_UNICODE_MARK,
  SDK_PHP_VERSION,
  SDK_PHP_WIDTH,
} from '#api/constants/sdk-php'
import { sdkListFields, sdkLists, sdkPascal } from '#api/lib/sdk-languages/model'
import type { DashboardDocsLanguageFacts } from '#api/types/interfaces/dashboard-docs'
import type {
  SdkFile,
  SdkLanguage,
  SdkMethodModel,
  SdkModel,
  SdkPhpSignature,
} from '#api/types/interfaces/sdk-languages'
import {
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

export const phpCallName = (method: SdkMethodModel): string =>
  `${method.namespace}->${method.call}`

const escaped = (found: string, mark: string): string => {
  if (mark === SDK_PHP_BACKSPACE_MARK) return SDK_PHP_BACKSPACE
  if (mark.startsWith(SDK_PHP_UNICODE_MARK) && mark.length > 1) return `\\u{${mark.slice(1)}}`
  return found
}

export const phpString = (text: string): string =>
  SDK_PHP_PLAIN.test(text)
    ? `'${text.replace(SDK_PHP_QUOTED, '\\$&')}'`
    : JSON.stringify(text).replace(SDK_PHP_ESCAPE, escaped).replace(SDK_PHP_INTERPOLATED, '\\$')

const phpScalar = (value: unknown): string => {
  if (value === null || value === undefined) return SDK_PHP_NULL
  return typeof value === 'string' ? phpString(value) : String(value)
}

const phpValue = (value: unknown, indent: string): string => {
  const inner = `${indent}${SDK_PHP_INDENT}`
  if (Array.isArray(value)) {
    const parts = value.map((item) => phpValue(item, inner))
    const flat = `[${parts.join(', ')}]`
    const simple = value.every((item) => item === null || typeof item !== 'object')
    if (simple && flat.length <= DASHBOARD_DOCS_INLINE_MAX) return flat
    return `[\n${parts.map((part) => `${inner}${part},`).join('\n')}\n${indent}]`
  }
  if (isRecord(value)) {
    const entries = Object.entries(value)
    if (entries.length === 0) return SDK_PHP_EMPTY_OBJECT
    const lines = entries.map(
      ([key, held]) => `${inner}${phpString(key)} => ${phpValue(held, inner)},`,
    )
    return `[\n${lines.join('\n')}\n${indent}]`
  }
  return phpScalar(value)
}

const phpFlat = (value: unknown): string => {
  if (Array.isArray(value)) return `[${value.map(phpFlat).join(', ')}]`
  if (!isRecord(value)) return phpScalar(value)
  const entries = Object.entries(value)
  if (entries.length === 0) return SDK_PHP_EMPTY_OBJECT
  return `[${entries.map(([key, held]) => `${phpString(key)} => ${phpFlat(held)}`).join(', ')}]`
}

export const phpExample = (method: SdkMethodModel): string => {
  const { [SDK_ID_FIELD]: id, ...rest } = method.sample
  const named = method.idFirst && typeof id === 'string'
  const input = named ? rest : method.sample
  const head = `$${PRODUCT_SLUG}->${phpCallName(method)}`
  const first = named ? [phpString(String(id))] : []
  if (Object.keys(input).length === 0) return `${head}(${first.join(', ')})`
  const flat = `${head}(${[...first, phpFlat(input)].join(', ')})`
  if (!flat.includes('\n') && flat.length <= SDK_PHP_EXAMPLE_WIDTH) return flat
  return `${head}(${[...first, phpValue(input, '')].join(', ')})`
}

const takesInput = (method: SdkMethodModel): boolean =>
  method.rest.fields.length > 0 || method.rest.kind !== SDK_SHAPE_KINDS.OBJECT

const answersArray = (method: SdkMethodModel): boolean =>
  method.output.kind === SDK_SHAPE_KINDS.OBJECT ||
  method.output.kind === SDK_SHAPE_KINDS.MAP ||
  method.output.kind === SDK_SHAPE_KINDS.LIST

const signatureOf = (method: SdkMethodModel): SdkPhpSignature => {
  const takes = takesInput(method)
  return {
    params: [
      ...(method.idFirst ? SDK_PHP_ID_PARAMS : []),
      ...(takes ? SDK_PHP_INPUT_PARAMS : []),
      ...(method.idempotent ? SDK_PHP_IDEMPOTENT_PARAMS : []),
    ],
    args: [
      phpString(method.name),
      phpString(method.verb),
      phpString(method.path),
      method.idFirst ? SDK_PHP_ID_ARG : SDK_PHP_NULL,
      takes ? SDK_PHP_INPUT_ARG : SDK_PHP_NULL,
      ...(method.idempotent ? SDK_PHP_IDEMPOTENT_ARGS : []),
    ],
    returns: answersArray(method) ? SDK_PHP_ARRAY : SDK_PHP_MIXED,
  }
}

const methodLines = (method: SdkMethodModel): string[] => {
  const { params, args, returns } = signatureOf(method)
  const call = `${SDK_PHP_INDENT_TWICE}return $this->${SDK_PHP_SEND}(${args.join(', ')});`
  return [
    `${SDK_PHP_INDENT}public function ${method.call}(${params.join(', ')}): ${returns}`,
    `${SDK_PHP_INDENT}{`,
    ...(call.length <= SDK_PHP_WIDTH
      ? [call]
      : [
          `${SDK_PHP_INDENT_TWICE}return $this->${SDK_PHP_SEND}(`,
          ...args.map((arg) => `${SDK_PHP_INDENT_TWICE}${SDK_PHP_INDENT}${arg},`),
          `${SDK_PHP_INDENT_TWICE});`,
        ]),
    `${SDK_PHP_INDENT}}`,
  ]
}

const header = (namespace: string): string[] => [
  SDK_PHP_OPEN,
  '',
  SDK_PHP_STRICT,
  '',
  `namespace ${namespace};`,
  '',
]

const resourcesNamespace = (): string => `${PRODUCT_PHP_NAMESPACE}\\${SDK_PHP_RESOURCES}`

const resourceFile = (namespace: SdkModel['namespaces'][number]): string =>
  [
    ...header(resourcesNamespace()),
    `use ${PRODUCT_PHP_NAMESPACE}\\${SDK_PHP_BASE};`,
    '',
    `final class ${sdkPascal(namespace.name)} extends ${SDK_PHP_BASE}`,
    '{',
    namespace.methods.map((method) => methodLines(method).join('\n')).join('\n\n'),
    '}',
    '',
  ].join('\n')

const clientResourcesFile = (model: SdkModel): string =>
  [
    ...header(PRODUCT_PHP_NAMESPACE),
    'use Closure;',
    '',
    `trait ${SDK_PHP_FILES.CLIENT_RESOURCES}`,
    '{',
    model.namespaces
      .map(
        (namespace) =>
          `${SDK_PHP_INDENT}public readonly ${SDK_PHP_RESOURCES}\\${sdkPascal(namespace.name)} $${namespace.name};`,
      )
      .join('\n\n'),
    '',
    `${SDK_PHP_INDENT}private function ${SDK_PHP_BIND}(Closure ${SDK_PHP_SENDER}): void`,
    `${SDK_PHP_INDENT}{`,
    ...model.namespaces.map(
      (namespace) =>
        `${SDK_PHP_INDENT_TWICE}$this->${namespace.name} = new ${SDK_PHP_RESOURCES}\\${sdkPascal(namespace.name)}(${SDK_PHP_SENDER});`,
    ),
    `${SDK_PHP_INDENT}}`,
    '}',
    '',
  ].join('\n')

const phpCodes = (): [string, string][] =>
  Object.entries(OPENSEND_ERROR_CODES).filter(
    ([, code]) => code !== OPENSEND_ERROR_CODES.ABORTED && code !== OPENSEND_ERROR_CODES.BROWSER,
  )

const phpList = (items: string[]): string => `[${items.join(', ')}]`

const listsValue = (model: SdkModel): string =>
  [
    '[',
    ...sdkLists(model).map(
      (method) =>
        `${SDK_PHP_INDENT_TWICE}${phpString(method.name)} => ${phpList(sdkListFields(method).map(phpString))},`,
    ),
    `${SDK_PHP_INDENT}]`,
  ].join('\n')

const constantPairs = (model: SdkModel): [string, string][] => [
  ['VERSION', phpString(SDK_PHP_VERSION)],
  ['SIGNATURE_HEADER', phpString(DASHBOARD_WEBHOOK_SIGNATURE_HEADER)],
  ['NAME', phpString(PRODUCT_NAME)],
  ['AGENT', phpString(SDK_PHP_AGENT)],
  ['DEFAULT_URL', phpString(PRODUCT_API_URL)],
  ['KEY_ENV', phpString(OPENSEND_KEY_ENV)],
  ['URL_ENV', phpString(OPENSEND_URL_ENV)],
  ['REQUEST_ID_HEADER', phpString(OPENSEND_REQUEST_ID_HEADER)],
  ['IDEMPOTENCY_HEADER', phpString(OPENSEND_IDEMPOTENCY_HEADER)],
  ['TIMEOUT_SECONDS', String(OPENSEND_TIMEOUT_MS / OPENSEND_MS_PER_SECOND)],
  ['TOLERANCE_SECONDS', String(OPENSEND_SIGNATURE_TOLERANCE_S)],
  ['RETRIES_MAX', String(OPENSEND_RETRIES_MAX)],
  ['RETRY_BASE_MS', String(OPENSEND_RETRY_BASE_MS)],
  ['RETRY_WAIT_MAX_MS', String(OPENSEND_RETRY_WAIT_MAX_MS)],
  ['RETRY_AFTER_HEADER', phpString(OPENSEND_RETRY_AFTER_HEADER)],
  ['RETRY_STATUSES', phpList(OPENSEND_RETRY_STATUSES.map(String))],
  ['RATE_LIMITED', String(OPENSEND_RATE_LIMITED)],
  ['SAFE_VERBS', phpList(OPENSEND_SAFE_VERBS.map(phpString))],
  ['PAGE_LIMIT', String(OPENSEND_PAGE_LIMIT)],
  ...phpCodes().map(([name, code]): [string, string] => [`${name}_CODE`, phpString(code)]),
  ['NETWORK_MESSAGE', phpString(OPENSEND_NETWORK_MESSAGE)],
  ['TIMEOUT_MESSAGE', phpString(OPENSEND_TIMEOUT_MESSAGE)],
  ['UNEXPECTED_MESSAGE', phpString(OPENSEND_UNEXPECTED_MESSAGE)],
  ['INVALID_ADDRESS_MESSAGE', phpString(OPENSEND_INVALID_ADDRESS)],
  ['INVALID_KEY_MESSAGE', phpString(OPENSEND_INVALID_KEY)],
  ['NO_SECRET_MESSAGE', phpString(OPENSEND_SIGNATURE_NO_SECRET)],
  ['SIGNATURE_MISSING_MESSAGE', phpString(OPENSEND_SIGNATURE_MISSING)],
  ['SIGNATURE_OLD_MESSAGE', phpString(OPENSEND_SIGNATURE_OLD)],
  ['SIGNATURE_WRONG_MESSAGE', phpString(OPENSEND_SIGNATURE_WRONG)],
  ['SIGNATURE_BODY_MESSAGE', phpString(OPENSEND_SIGNATURE_BODY)],
  ['LISTS', listsValue(model)],
]

const constantsFile = (model: SdkModel): string =>
  [
    ...header(PRODUCT_PHP_NAMESPACE),
    `final class ${SDK_PHP_FILES.CONSTANTS}`,
    '{',
    ...constantPairs(model).map(([name, value]) => `${SDK_PHP_INDENT}public const ${name} = ${value};`),
    '}',
    '',
  ].join('\n')

const sourceFile = (name: string): string => `${SDK_PHP_SOURCE}/${name}${SDK_PHP_EXTENSION}`

const phpFiles = (model: SdkModel): SdkFile[] => [
  { path: sourceFile(SDK_PHP_FILES.CONSTANTS), content: constantsFile(model) },
  { path: sourceFile(SDK_PHP_FILES.CLIENT_RESOURCES), content: clientResourcesFile(model) },
  ...model.namespaces.map((namespace) => ({
    path: sourceFile(`${SDK_PHP_RESOURCES}/${sdkPascal(namespace.name)}`),
    content: resourceFile(namespace),
  })),
]

const phpFacts = (): DashboardDocsLanguageFacts => ({
  package: PRODUCT_PACKAGIST_PACKAGE,
  module: PRODUCT_PHP_NAMESPACE,
  version: SDK_PHP_VERSION,
  floor: SDK_PHP_FLOOR,
  keyEnv: OPENSEND_KEY_ENV,
  urlEnv: OPENSEND_URL_ENV,
  timeoutSeconds: OPENSEND_TIMEOUT_MS / OPENSEND_MS_PER_SECOND,
  toleranceSeconds: OPENSEND_SIGNATURE_TOLERANCE_S,
  signatureHeader: DASHBOARD_WEBHOOK_SIGNATURE_HEADER,
  codes: phpCodes().map(([, code]) => ({
    code,
    message:
      SDK_PHP_CODE_DETAILS[code] ??
      DASHBOARD_DOCS_SDK_CODES[code as keyof typeof DASHBOARD_DOCS_SDK_CODES],
  })),
})

export const phpLanguage: SdkLanguage = {
  id: SDK_LANGUAGE_IDS.PHP,
  root: SDK_PHP_ROOT,
  files: phpFiles,
  example: phpExample,
  facts: phpFacts,
}

import { DASHBOARD_CAMEL_HUMP } from '#api/constants/dashboard'
import {
  DASHBOARD_DOCS_INLINE_MAX,
  DASHBOARD_DOCS_SDK_CODES,
} from '#api/constants/dashboard-docs'
import { DASHBOARD_WEBHOOK_SIGNATURE_HEADER } from '#api/constants/dashboard-webhooks'
import {
  PRODUCT_API_URL,
  PRODUCT_CLASS,
  PRODUCT_NAME,
  PRODUCT_RUBY_GEM,
  PRODUCT_RUBY_REQUIRE,
  PRODUCT_SLUG,
} from '#api/constants/product-config'
import { SDK_ID_FIELD, SDK_LANGUAGE_IDS, SDK_SHAPE_KINDS } from '#api/constants/sdk-languages'
import {
  SDK_RUBY_AGENT,
  SDK_RUBY_CLIENT,
  SDK_RUBY_CODE_DETAILS,
  SDK_RUBY_ESCAPED_INTERPOLATION,
  SDK_RUBY_EXAMPLE_WIDTH,
  SDK_RUBY_EXTENSION,
  SDK_RUBY_FIELD_PARAMS,
  SDK_RUBY_FILES,
  SDK_RUBY_FLOOR,
  SDK_RUBY_ID_PARAMS,
  SDK_RUBY_IDEMPOTENT_ARGS,
  SDK_RUBY_IDEMPOTENT_PARAMS,
  SDK_RUBY_INDENT,
  SDK_RUBY_INPUT_PARAMS,
  SDK_RUBY_INTERPOLATION,
  SDK_RUBY_LABEL,
  SDK_RUBY_LIB,
  SDK_RUBY_MAGIC,
  SDK_RUBY_NIL,
  SDK_RUBY_PACKAGE_ROOT,
  SDK_RUBY_PUBLIC_CONSTANTS,
  SDK_RUBY_REQUIRES,
  SDK_RUBY_RESERVED,
  SDK_RUBY_RESOURCE_BASE,
  SDK_RUBY_RESOURCES_MODULE,
  SDK_RUBY_ROOT,
  SDK_RUBY_SEND,
  SDK_RUBY_VERSION,
  SDK_RUBY_WIDTH,
} from '#api/constants/sdk-ruby'
import { sdkListFields, sdkLists, sdkPascal } from '#api/lib/sdk-languages/model'
import type { DashboardDocsLanguageFacts } from '#api/types/interfaces/dashboard-docs'
import type {
  SdkFile,
  SdkLanguage,
  SdkMethodModel,
  SdkModel,
  SdkRubySignature,
} from '#api/types/interfaces/sdk-languages'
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

export const rubyName = (name: string): string => {
  const snake = name.replace(DASHBOARD_CAMEL_HUMP, '_$1').toLowerCase()
  return SDK_RUBY_RESERVED.includes(snake) ? `${snake}_` : snake
}

export const rubyCallName = (method: SdkMethodModel): string =>
  `${rubyName(method.namespace)}.${rubyName(method.call)}`

export const rubyString = (text: string): string =>
  JSON.stringify(text).replace(SDK_RUBY_INTERPOLATION, SDK_RUBY_ESCAPED_INTERPOLATION)

const rubyScalar = (value: unknown): string => {
  if (value === null || value === undefined) return SDK_RUBY_NIL
  return typeof value === 'string' ? rubyString(value) : String(value)
}

const rubyKey = (key: string): string => `${SDK_RUBY_LABEL.test(key) ? key : rubyString(key)}:`

const rubyValue = (value: unknown, indent: string): string => {
  const inner = `${indent}${SDK_RUBY_INDENT}`
  if (Array.isArray(value)) {
    const parts = value.map((item) => rubyValue(item, inner))
    const flat = `[${parts.join(', ')}]`
    const simple = value.every((item) => item === null || typeof item !== 'object')
    if (simple && flat.length <= DASHBOARD_DOCS_INLINE_MAX) return flat
    return `[\n${parts.map((part) => `${inner}${part},`).join('\n')}\n${indent}]`
  }
  if (isRecord(value)) {
    const entries = Object.entries(value)
    if (entries.length === 0) return '{}'
    const lines = entries.map(([key, held]) => `${inner}${rubyKey(key)} ${rubyValue(held, inner)},`)
    return `{\n${lines.join('\n')}\n${indent}}`
  }
  return rubyScalar(value)
}

export const rubyExample = (method: SdkMethodModel): string => {
  const { [SDK_ID_FIELD]: id, ...rest } = method.sample
  const named = method.idFirst && typeof id === 'string'
  const input = named ? rest : method.sample
  const head = `${PRODUCT_SLUG}.${rubyCallName(method)}`
  const first = named ? [rubyString(String(id))] : []
  const entries = Object.entries(input)
  if (first.length === 0 && entries.length === 0) return head
  const keywords = (indent: string): string[] =>
    entries.map(([key, value]) => `${rubyKey(key)} ${rubyValue(value, indent)}`)
  const flat = `${head}(${[...first, ...keywords('')].join(', ')})`
  if (!flat.includes('\n') && flat.length <= SDK_RUBY_EXAMPLE_WIDTH) return flat
  const lines = [...first, ...keywords(SDK_RUBY_INDENT)]
  return `${head}(\n${lines.map((line) => `${SDK_RUBY_INDENT}${line},`).join('\n')}\n)`
}

const takesInput = (method: SdkMethodModel): boolean =>
  method.rest.fields.length > 0 || method.rest.kind !== SDK_SHAPE_KINDS.OBJECT

const signatureOf = (method: SdkMethodModel): SdkRubySignature => {
  const takes = takesInput(method)
  return {
    params: [
      ...(method.idFirst ? SDK_RUBY_ID_PARAMS : []),
      ...(takes ? SDK_RUBY_INPUT_PARAMS : []),
      ...(method.idempotent ? SDK_RUBY_IDEMPOTENT_PARAMS : []),
      ...(takes ? SDK_RUBY_FIELD_PARAMS : []),
    ],
    args: [
      rubyString(rubyCallName(method)),
      rubyString(method.verb),
      rubyString(method.path),
      method.idFirst ? 'id' : SDK_RUBY_NIL,
      takes ? 'params' : SDK_RUBY_NIL,
      takes ? 'fields' : SDK_RUBY_NIL,
      ...(method.idempotent ? SDK_RUBY_IDEMPOTENT_ARGS : []),
    ],
  }
}

const methodLines = (method: SdkMethodModel, indent: string): string[] => {
  const { params, args } = signatureOf(method)
  const name = rubyName(method.call)
  const inner = `${indent}${SDK_RUBY_INDENT}`
  const call = `${inner}${SDK_RUBY_SEND}(${args.join(', ')})`
  return [
    params.length > 0 ? `${indent}def ${name}(${params.join(', ')})` : `${indent}def ${name}`,
    ...(call.length <= SDK_RUBY_WIDTH
      ? [call]
      : [
          `${inner}${SDK_RUBY_SEND}(`,
          ...args.map((arg) => `${inner}${SDK_RUBY_INDENT}${arg},`),
          `${inner})`,
        ]),
    `${indent}end`,
  ]
}

const resourcesFile = (model: SdkModel): string => {
  const outer = SDK_RUBY_INDENT
  const middle = `${outer}${SDK_RUBY_INDENT}`
  const inner = `${middle}${SDK_RUBY_INDENT}`
  const classes = model.namespaces.map((namespace) =>
    [
      `${middle}class ${sdkPascal(namespace.name)} < ${SDK_RUBY_RESOURCE_BASE}`,
      ...namespace.methods.flatMap((method, place) => [
        ...(place > 0 ? [''] : []),
        ...methodLines(method, inner),
      ]),
      `${middle}end`,
    ].join('\n'),
  )
  const accessors = model.namespaces.map((namespace) => {
    const name = rubyName(namespace.name)
    return [
      `${outer}${SDK_RUBY_INDENT}def ${name}`,
      `${middle}${SDK_RUBY_INDENT}@${name} ||= ${SDK_RUBY_RESOURCES_MODULE}::${sdkPascal(namespace.name)}.new(self)`,
      `${outer}${SDK_RUBY_INDENT}end`,
    ].join('\n')
  })
  return [
    SDK_RUBY_MAGIC,
    '',
    `module ${PRODUCT_CLASS}`,
    `${outer}module ${SDK_RUBY_RESOURCES_MODULE}`,
    classes.join('\n\n'),
    `${outer}end`,
    '',
    `${outer}class ${SDK_RUBY_CLIENT}`,
    accessors.join('\n\n'),
    `${outer}end`,
    'end',
    '',
  ].join('\n')
}

const rubyCodes = (): [string, string][] =>
  Object.entries(OPENSEND_ERROR_CODES).filter(([, code]) => code !== OPENSEND_ERROR_CODES.ABORTED)

const rubyList = (items: string[]): string => `[${items.join(', ')}].freeze`

const listsValue = (model: SdkModel): string =>
  [
    '{',
    ...sdkLists(model).map(
      (method) =>
        `${SDK_RUBY_INDENT}${SDK_RUBY_INDENT}${rubyString(rubyCallName(method))} => ${rubyList(sdkListFields(method).map(rubyString))},`,
    ),
    `${SDK_RUBY_INDENT}}.freeze`,
  ].join('\n')

const constantPairs = (model: SdkModel): [string, string][] => [
  ['SIGNATURE_HEADER', rubyString(DASHBOARD_WEBHOOK_SIGNATURE_HEADER)],
  ['NAME', rubyString(PRODUCT_NAME)],
  ['AGENT', rubyString(SDK_RUBY_AGENT)],
  ['DEFAULT_URL', rubyString(PRODUCT_API_URL)],
  ['KEY_ENV', rubyString(OPENSEND_KEY_ENV)],
  ['URL_ENV', rubyString(OPENSEND_URL_ENV)],
  ['REQUEST_ID_HEADER', rubyString(OPENSEND_REQUEST_ID_HEADER)],
  ['IDEMPOTENCY_HEADER', rubyString(OPENSEND_IDEMPOTENCY_HEADER)],
  ['TIMEOUT_SECONDS', String(OPENSEND_TIMEOUT_MS / OPENSEND_MS_PER_SECOND)],
  ['TOLERANCE_SECONDS', String(OPENSEND_SIGNATURE_TOLERANCE_S)],
  ['RETRIES_MAX', String(OPENSEND_RETRIES_MAX)],
  ['RETRY_BASE_SECONDS', String(OPENSEND_RETRY_BASE_MS / OPENSEND_MS_PER_SECOND)],
  ['RETRY_WAIT_MAX_SECONDS', String(OPENSEND_RETRY_WAIT_MAX_MS / OPENSEND_MS_PER_SECOND)],
  ['RETRY_AFTER_HEADER', rubyString(OPENSEND_RETRY_AFTER_HEADER)],
  ['RETRY_STATUSES', rubyList(OPENSEND_RETRY_STATUSES.map(String))],
  ['RATE_LIMITED', String(OPENSEND_RATE_LIMITED)],
  ['SAFE_VERBS', rubyList(OPENSEND_SAFE_VERBS.map(rubyString))],
  ['PAGE_LIMIT', String(OPENSEND_PAGE_LIMIT)],
  ...rubyCodes().map(([name, code]): [string, string] => [`${name}_CODE`, rubyString(code)]),
  ['NETWORK_MESSAGE', rubyString(OPENSEND_NETWORK_MESSAGE)],
  ['TIMEOUT_MESSAGE', rubyString(OPENSEND_TIMEOUT_MESSAGE)],
  ['UNEXPECTED_MESSAGE', rubyString(OPENSEND_UNEXPECTED_MESSAGE)],
  ['INVALID_ADDRESS_MESSAGE', rubyString(OPENSEND_INVALID_ADDRESS)],
  ['INVALID_KEY_MESSAGE', rubyString(OPENSEND_INVALID_KEY)],
  ['BROWSER_MESSAGE', rubyString(OPENSEND_BROWSER_REFUSED)],
  ['NO_SECRET_MESSAGE', rubyString(OPENSEND_SIGNATURE_NO_SECRET)],
  ['SIGNATURE_MISSING_MESSAGE', rubyString(OPENSEND_SIGNATURE_MISSING)],
  ['SIGNATURE_OLD_MESSAGE', rubyString(OPENSEND_SIGNATURE_OLD)],
  ['SIGNATURE_WRONG_MESSAGE', rubyString(OPENSEND_SIGNATURE_WRONG)],
  ['SIGNATURE_BODY_MESSAGE', rubyString(OPENSEND_SIGNATURE_BODY)],
  ['LISTS', listsValue(model)],
]

const constantsFile = (model: SdkModel): string => {
  const pairs = constantPairs(model)
  const hidden = pairs.filter(([name]) => !SDK_RUBY_PUBLIC_CONSTANTS.includes(name))
  return [
    SDK_RUBY_MAGIC,
    '',
    `module ${PRODUCT_CLASS}`,
    ...pairs.map(([name, value]) => `${SDK_RUBY_INDENT}${name} = ${value}`),
    '',
    `${SDK_RUBY_INDENT}private_constant(`,
    ...hidden.map(([name]) => `${SDK_RUBY_INDENT}${SDK_RUBY_INDENT}:${name},`),
    `${SDK_RUBY_INDENT})`,
    'end',
    '',
  ].join('\n')
}

const versionFile = (): string =>
  [
    SDK_RUBY_MAGIC,
    '',
    `module ${PRODUCT_CLASS}`,
    `${SDK_RUBY_INDENT}VERSION = ${rubyString(SDK_RUBY_VERSION)}`,
    'end',
    '',
  ].join('\n')

const entryFile = (): string =>
  [
    SDK_RUBY_MAGIC,
    '',
    ...SDK_RUBY_REQUIRES.map(
      (file) => `require_relative ${rubyString(`${PRODUCT_RUBY_REQUIRE}/${file}`)}`,
    ),
    '',
  ].join('\n')

const gemNameFile = (): string =>
  [SDK_RUBY_MAGIC, '', `require_relative ${rubyString(PRODUCT_RUBY_REQUIRE)}`, ''].join('\n')

const packageFile = (file: string): string => `${SDK_RUBY_PACKAGE_ROOT}/${file}${SDK_RUBY_EXTENSION}`

const rubyFiles = (model: SdkModel): SdkFile[] => [
  { path: `${SDK_RUBY_LIB}/${PRODUCT_RUBY_REQUIRE}${SDK_RUBY_EXTENSION}`, content: entryFile() },
  { path: `${SDK_RUBY_LIB}/${PRODUCT_RUBY_GEM}${SDK_RUBY_EXTENSION}`, content: gemNameFile() },
  { path: packageFile(SDK_RUBY_FILES.VERSION), content: versionFile() },
  { path: packageFile(SDK_RUBY_FILES.CONSTANTS), content: constantsFile(model) },
  { path: packageFile(SDK_RUBY_FILES.RESOURCES), content: resourcesFile(model) },
]

const rubyFacts = (): DashboardDocsLanguageFacts => ({
  package: PRODUCT_RUBY_GEM,
  module: PRODUCT_CLASS,
  version: SDK_RUBY_VERSION,
  floor: SDK_RUBY_FLOOR,
  keyEnv: OPENSEND_KEY_ENV,
  urlEnv: OPENSEND_URL_ENV,
  timeoutSeconds: OPENSEND_TIMEOUT_MS / OPENSEND_MS_PER_SECOND,
  toleranceSeconds: OPENSEND_SIGNATURE_TOLERANCE_S,
  signatureHeader: DASHBOARD_WEBHOOK_SIGNATURE_HEADER,
  codes: rubyCodes().map(([, code]) => ({
    code,
    message:
      SDK_RUBY_CODE_DETAILS[code] ??
      DASHBOARD_DOCS_SDK_CODES[code as keyof typeof DASHBOARD_DOCS_SDK_CODES],
  })),
})

export const rubyLanguage: SdkLanguage = {
  id: SDK_LANGUAGE_IDS.RUBY,
  root: SDK_RUBY_ROOT,
  files: rubyFiles,
  example: rubyExample,
  facts: rubyFacts,
}

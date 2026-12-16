import {
  DASHBOARD_DOCS_INLINE_MAX,
  DASHBOARD_DOCS_SDK_CODES,
} from '#api/constants/dashboard-docs'
import { DASHBOARD_WEBHOOK_SIGNATURE_HEADER } from '#api/constants/dashboard-webhooks'
import {
  PRODUCT_API_URL,
  PRODUCT_DOTNET_NAMESPACE,
  PRODUCT_NAME,
  PRODUCT_NUGET_PACKAGE,
  PRODUCT_SLUG,
} from '#api/constants/product-config'
import {
  SDK_DOTNET_AGENT,
  SDK_DOTNET_ANSWER,
  SDK_DOTNET_ASYNC,
  SDK_DOTNET_ATTACH,
  SDK_DOTNET_AWAIT,
  SDK_DOTNET_BASE,
  SDK_DOTNET_BODY,
  SDK_DOTNET_CANCEL_ARG,
  SDK_DOTNET_CANCEL_PARAM,
  SDK_DOTNET_CLIENT,
  SDK_DOTNET_CODE_DETAILS,
  SDK_DOTNET_EMPTY_LIST,
  SDK_DOTNET_EXAMPLE_WIDTH,
  SDK_DOTNET_EXTENSION,
  SDK_DOTNET_FILES,
  SDK_DOTNET_FLOOR,
  SDK_DOTNET_ID_ARG,
  SDK_DOTNET_ID_PARAM,
  SDK_DOTNET_IDEMPOTENT_ARG,
  SDK_DOTNET_IDEMPOTENT_PARAM,
  SDK_DOTNET_INDENT,
  SDK_DOTNET_INDENT_TWICE,
  SDK_DOTNET_INPUT_ARG,
  SDK_DOTNET_INPUT_OPTIONAL_PARAM,
  SDK_DOTNET_INPUT_PARAM,
  SDK_DOTNET_LIST,
  SDK_DOTNET_MIXED_LIST,
  SDK_DOTNET_NULL,
  SDK_DOTNET_RESOURCES,
  SDK_DOTNET_ROOT,
  SDK_DOTNET_SEND,
  SDK_DOTNET_SOURCE,
  SDK_DOTNET_VERSION,
  SDK_DOTNET_WORD,
} from '#api/constants/sdk-dotnet'
import { SDK_ID_FIELD, SDK_LANGUAGE_IDS } from '#api/constants/sdk-languages'
import { sdkListFields, sdkLists, sdkPascal } from '#api/lib/sdk-languages/model'
import type { DashboardDocsLanguageFacts } from '#api/types/interfaces/dashboard-docs'
import type {
  SdkDotnetSignature,
  SdkFile,
  SdkLanguage,
  SdkMethodModel,
  SdkModel,
} from '#api/types/interfaces/sdk-languages'
import {
  OPENSEND_ABORTED_MESSAGE,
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

export const dotnetResourceName = (namespace: string): string => sdkPascal(namespace)

export const dotnetMethodName = (call: string): string => `${sdkPascal(call)}${SDK_DOTNET_ASYNC}`

export const dotnetCallName = (method: SdkMethodModel): string =>
  `${dotnetResourceName(method.namespace)}.${dotnetMethodName(method.call)}`

export const dotnetString = (text: string): string => JSON.stringify(text)

const dotnetName = (upperSnake: string): string =>
  upperSnake.toLowerCase().replace(SDK_DOTNET_WORD, (_word, _gap, letter: string) => letter.toUpperCase())

const dotnetScalar = (value: unknown): string => {
  if (value === null || value === undefined) return SDK_DOTNET_NULL
  return typeof value === 'string' ? dotnetString(value) : String(value)
}

const listOpener = (items: unknown[]): string => {
  if (items.length === 0) return SDK_DOTNET_EMPTY_LIST
  const kinds = new Set(items.map((item) => (isRecord(item) ? 'record' : typeof item)))
  const alike = kinds.size === 1 && !items.includes(null) && !items.some(Array.isArray)
  return alike ? SDK_DOTNET_LIST : SDK_DOTNET_MIXED_LIST
}

const dotnetFlat = (value: unknown): string => {
  if (Array.isArray(value)) {
    if (value.length === 0) return SDK_DOTNET_EMPTY_LIST
    return `${listOpener(value)} { ${value.map(dotnetFlat).join(', ')} }`
  }
  if (!isRecord(value)) return dotnetScalar(value)
  const entries = Object.entries(value)
  if (entries.length === 0) return `new ${SDK_DOTNET_BODY}()`
  const pairs = entries.map(([key, held]) => `[${dotnetString(key)}] = ${dotnetFlat(held)}`)
  return `new ${SDK_DOTNET_BODY} { ${pairs.join(', ')} }`
}

const dotnetValue = (value: unknown, indent: string): string => {
  const inner = `${indent}${SDK_DOTNET_INDENT}`
  if (Array.isArray(value)) {
    const flat = dotnetFlat(value)
    const simple = value.every((item) => item === null || typeof item !== 'object')
    if (value.length === 0 || (simple && flat.length <= DASHBOARD_DOCS_INLINE_MAX)) return flat
    const parts = value.map((item) => `${inner}${dotnetValue(item, inner)},`)
    return `${listOpener(value)}\n${indent}{\n${parts.join('\n')}\n${indent}}`
  }
  if (isRecord(value)) {
    const entries = Object.entries(value)
    if (entries.length === 0) return `new ${SDK_DOTNET_BODY}()`
    const lines = entries.map(
      ([key, held]) => `${inner}[${dotnetString(key)}] = ${dotnetValue(held, inner)},`,
    )
    return `new ${SDK_DOTNET_BODY}\n${indent}{\n${lines.join('\n')}\n${indent}}`
  }
  return dotnetScalar(value)
}

export const dotnetExample = (method: SdkMethodModel): string => {
  const { [SDK_ID_FIELD]: id, ...rest } = method.sample
  const named = method.idFirst && typeof id === 'string'
  const input = named ? rest : method.sample
  const head = `${SDK_DOTNET_AWAIT}${PRODUCT_SLUG}.${dotnetCallName(method)}`
  const first = named ? [dotnetString(String(id))] : []
  if (Object.keys(input).length === 0) return `${head}(${first.join(', ')})`
  const flat = `${head}(${[...first, dotnetFlat(input)].join(', ')})`
  if (flat.length <= SDK_DOTNET_EXAMPLE_WIDTH) return flat
  return `${head}(${[...first, dotnetValue(input, '')].join(', ')})`
}

const takesInput = (method: SdkMethodModel): boolean => method.rest.fields.length > 0

const needsInput = (method: SdkMethodModel): boolean =>
  method.rest.fields.some((field) => field.required)

const inputParam = (method: SdkMethodModel): string[] => {
  if (!takesInput(method)) return []
  return [needsInput(method) ? SDK_DOTNET_INPUT_PARAM : SDK_DOTNET_INPUT_OPTIONAL_PARAM]
}

export const dotnetSignatureOf = (method: SdkMethodModel): SdkDotnetSignature => ({
  params: [
    ...(method.idFirst ? [SDK_DOTNET_ID_PARAM] : []),
    ...inputParam(method),
    ...(method.idempotent ? [SDK_DOTNET_IDEMPOTENT_PARAM] : []),
    SDK_DOTNET_CANCEL_PARAM,
  ],
  args: [
    dotnetString(method.name),
    dotnetString(method.verb),
    dotnetString(method.path),
    method.idFirst ? SDK_DOTNET_ID_ARG : SDK_DOTNET_NULL,
    takesInput(method) ? SDK_DOTNET_INPUT_ARG : SDK_DOTNET_NULL,
    method.idempotent ? SDK_DOTNET_IDEMPOTENT_ARG : SDK_DOTNET_NULL,
    SDK_DOTNET_CANCEL_ARG,
  ],
})

const methodLines = (method: SdkMethodModel): string => {
  const { params, args } = dotnetSignatureOf(method)
  const opened = `${SDK_DOTNET_INDENT}public ${SDK_DOTNET_ANSWER} ${dotnetMethodName(method.call)}(`
  const head =
    params.length === 1
      ? [`${opened}${params[0]}) =>`]
      : [
          opened,
          ...params.map(
            (param, at) =>
              `${SDK_DOTNET_INDENT_TWICE}${param}${at === params.length - 1 ? ') =>' : ','}`,
          ),
        ]
  return [...head, `${SDK_DOTNET_INDENT_TWICE}${SDK_DOTNET_SEND}(${args.join(', ')});`].join('\n')
}

const resourcesNamespace = (): string => `${PRODUCT_DOTNET_NAMESPACE}.${SDK_DOTNET_RESOURCES}`

const resourceFile = (namespace: SdkModel['namespaces'][number]): string =>
  [
    'using System.Text.Json.Nodes;',
    '',
    `namespace ${resourcesNamespace()};`,
    '',
    `public sealed class ${dotnetResourceName(namespace.name)} : ${SDK_DOTNET_BASE}`,
    '{',
    `${SDK_DOTNET_INDENT}internal ${dotnetResourceName(namespace.name)}(${SDK_DOTNET_CLIENT} client)`,
    `${SDK_DOTNET_INDENT_TWICE}: base(client)`,
    `${SDK_DOTNET_INDENT}{`,
    `${SDK_DOTNET_INDENT}}`,
    '',
    namespace.methods.map(methodLines).join('\n\n'),
    '}',
    '',
  ].join('\n')

const clientResourcesFile = (model: SdkModel): string =>
  [
    `using ${resourcesNamespace()};`,
    '',
    `namespace ${PRODUCT_DOTNET_NAMESPACE};`,
    '',
    `public sealed partial class ${SDK_DOTNET_CLIENT}`,
    '{',
    model.namespaces
      .map(
        (namespace) =>
          `${SDK_DOTNET_INDENT}public ${dotnetResourceName(namespace.name)} ${dotnetResourceName(namespace.name)} { get; private set; } = null!;`,
      )
      .join('\n\n'),
    '',
    `${SDK_DOTNET_INDENT}private void ${SDK_DOTNET_ATTACH}()`,
    `${SDK_DOTNET_INDENT}{`,
    ...model.namespaces.map(
      (namespace) =>
        `${SDK_DOTNET_INDENT_TWICE}${dotnetResourceName(namespace.name)} = new ${dotnetResourceName(namespace.name)}(this);`,
    ),
    `${SDK_DOTNET_INDENT}}`,
    '}',
    '',
  ].join('\n')

const dotnetCodes = (): [string, string][] =>
  Object.entries(OPENSEND_ERROR_CODES).filter(([, code]) => code !== OPENSEND_ERROR_CODES.BROWSER)

const textConstant = (name: string, value: string): string =>
  `${SDK_DOTNET_INDENT}internal const string ${name} = ${dotnetString(value)};`

const wholeConstant = (name: string, value: number): string =>
  `${SDK_DOTNET_INDENT}internal const int ${name} = ${value};`

const dotnetArray = (items: string[]): string => `{ ${items.join(', ')} }`

const listsLines = (model: SdkModel): string[] => [
  `${SDK_DOTNET_INDENT}internal static readonly IReadOnlyDictionary<string, string[]> Lists = new Dictionary<string, string[]>(StringComparer.Ordinal)`,
  `${SDK_DOTNET_INDENT}{`,
  ...sdkLists(model).map(
    (method) =>
      `${SDK_DOTNET_INDENT_TWICE}[${dotnetString(method.name)}] = new[] ${dotnetArray(sdkListFields(method).map(dotnetString))},`,
  ),
  `${SDK_DOTNET_INDENT}};`,
]

const constantLines = (model: SdkModel): string[] => [
  textConstant('Version', SDK_DOTNET_VERSION),
  textConstant('SignatureHeader', DASHBOARD_WEBHOOK_SIGNATURE_HEADER),
  textConstant('Name', PRODUCT_NAME),
  textConstant('Agent', SDK_DOTNET_AGENT),
  textConstant('DefaultUrl', PRODUCT_API_URL),
  textConstant('KeyEnv', OPENSEND_KEY_ENV),
  textConstant('UrlEnv', OPENSEND_URL_ENV),
  textConstant('RequestIdHeader', OPENSEND_REQUEST_ID_HEADER),
  textConstant('IdempotencyHeader', OPENSEND_IDEMPOTENCY_HEADER),
  wholeConstant('TimeoutSeconds', OPENSEND_TIMEOUT_MS / OPENSEND_MS_PER_SECOND),
  wholeConstant('ToleranceSeconds', OPENSEND_SIGNATURE_TOLERANCE_S),
  wholeConstant('RetriesMax', OPENSEND_RETRIES_MAX),
  wholeConstant('RetryBaseMs', OPENSEND_RETRY_BASE_MS),
  wholeConstant('RetryWaitMaxMs', OPENSEND_RETRY_WAIT_MAX_MS),
  textConstant('RetryAfterHeader', OPENSEND_RETRY_AFTER_HEADER),
  `${SDK_DOTNET_INDENT}internal static readonly int[] RetryStatuses = ${dotnetArray(OPENSEND_RETRY_STATUSES.map(String))};`,
  wholeConstant('RateLimited', OPENSEND_RATE_LIMITED),
  `${SDK_DOTNET_INDENT}internal static readonly string[] SafeVerbs = ${dotnetArray(OPENSEND_SAFE_VERBS.map(dotnetString))};`,
  wholeConstant('PageLimit', OPENSEND_PAGE_LIMIT),
  ...dotnetCodes().map(([name, code]) => textConstant(`${dotnetName(name)}Code`, code)),
  textConstant('NetworkMessage', OPENSEND_NETWORK_MESSAGE),
  textConstant('TimeoutMessage', OPENSEND_TIMEOUT_MESSAGE),
  textConstant('AbortedMessage', OPENSEND_ABORTED_MESSAGE),
  textConstant('UnexpectedMessage', OPENSEND_UNEXPECTED_MESSAGE),
  textConstant('InvalidAddressMessage', OPENSEND_INVALID_ADDRESS),
  textConstant('InvalidKeyMessage', OPENSEND_INVALID_KEY),
  textConstant('NoSecretMessage', OPENSEND_SIGNATURE_NO_SECRET),
  textConstant('SignatureMissingMessage', OPENSEND_SIGNATURE_MISSING),
  textConstant('SignatureOldMessage', OPENSEND_SIGNATURE_OLD),
  textConstant('SignatureWrongMessage', OPENSEND_SIGNATURE_WRONG),
  textConstant('SignatureBodyMessage', OPENSEND_SIGNATURE_BODY),
  ...listsLines(model),
]

const constantsFile = (model: SdkModel): string =>
  [
    `namespace ${PRODUCT_DOTNET_NAMESPACE};`,
    '',
    `internal static class ${SDK_DOTNET_FILES.CONSTANTS}`,
    '{',
    ...constantLines(model),
    '}',
    '',
  ].join('\n')

const sourceFile = (name: string): string => `${SDK_DOTNET_SOURCE}/${name}${SDK_DOTNET_EXTENSION}`

const dotnetFiles = (model: SdkModel): SdkFile[] => [
  { path: sourceFile(SDK_DOTNET_FILES.CONSTANTS), content: constantsFile(model) },
  { path: sourceFile(SDK_DOTNET_FILES.CLIENT_RESOURCES), content: clientResourcesFile(model) },
  ...model.namespaces.map((namespace) => ({
    path: sourceFile(`${SDK_DOTNET_RESOURCES}/${dotnetResourceName(namespace.name)}`),
    content: resourceFile(namespace),
  })),
]

const dotnetFacts = (): DashboardDocsLanguageFacts => ({
  package: PRODUCT_NUGET_PACKAGE,
  module: PRODUCT_DOTNET_NAMESPACE,
  version: SDK_DOTNET_VERSION,
  floor: SDK_DOTNET_FLOOR,
  keyEnv: OPENSEND_KEY_ENV,
  urlEnv: OPENSEND_URL_ENV,
  timeoutSeconds: OPENSEND_TIMEOUT_MS / OPENSEND_MS_PER_SECOND,
  toleranceSeconds: OPENSEND_SIGNATURE_TOLERANCE_S,
  signatureHeader: DASHBOARD_WEBHOOK_SIGNATURE_HEADER,
  codes: dotnetCodes().map(([, code]) => ({
    code,
    message:
      SDK_DOTNET_CODE_DETAILS[code] ??
      DASHBOARD_DOCS_SDK_CODES[code as keyof typeof DASHBOARD_DOCS_SDK_CODES],
  })),
})

export const dotnetLanguage: SdkLanguage = {
  id: SDK_LANGUAGE_IDS.DOTNET,
  root: SDK_DOTNET_ROOT,
  files: dotnetFiles,
  example: dotnetExample,
  facts: dotnetFacts,
}

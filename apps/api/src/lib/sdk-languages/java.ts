import {
  DASHBOARD_DOCS_INLINE_MAX,
  DASHBOARD_DOCS_SDK_CODES,
} from '#api/constants/dashboard-docs'
import { DASHBOARD_WEBHOOK_SIGNATURE_HEADER } from '#api/constants/dashboard-webhooks'
import {
  PRODUCT_API_URL,
  PRODUCT_JAVA_PACKAGE,
  PRODUCT_MAVEN_PACKAGE,
  PRODUCT_NAME,
  PRODUCT_SLUG,
} from '#api/constants/product-config'
import { SDK_ID_FIELD, SDK_LANGUAGE_IDS } from '#api/constants/sdk-languages'
import {
  SDK_JAVA_AGENT,
  SDK_JAVA_ANSWER,
  SDK_JAVA_BASE,
  SDK_JAVA_BIND,
  SDK_JAVA_BODY,
  SDK_JAVA_CODE_DETAILS,
  SDK_JAVA_EXAMPLE_WIDTH,
  SDK_JAVA_EXTENSION,
  SDK_JAVA_FILES,
  SDK_JAVA_FLOOR,
  SDK_JAVA_ID_ARG,
  SDK_JAVA_ID_PARAM,
  SDK_JAVA_IDEMPOTENT_ARG,
  SDK_JAVA_IDEMPOTENT_PARAM,
  SDK_JAVA_INDENT,
  SDK_JAVA_INDENT_TWICE,
  SDK_JAVA_INPUT_ARG,
  SDK_JAVA_INPUT_PARAM,
  SDK_JAVA_INT_MAX,
  SDK_JAVA_LIST,
  SDK_JAVA_LONG_MARK,
  SDK_JAVA_NAME_TAKEN,
  SDK_JAVA_NULL,
  SDK_JAVA_NULL_ITEM,
  SDK_JAVA_RESOURCES,
  SDK_JAVA_ROOT,
  SDK_JAVA_SEND,
  SDK_JAVA_SENDER,
  SDK_JAVA_SENDER_ARG,
  SDK_JAVA_SOURCE,
  SDK_JAVA_TAKEN,
  SDK_JAVA_TEXT,
  SDK_JAVA_VERSION,
  SDK_JAVA_WHOLE,
  SDK_JAVA_WIDTH,
} from '#api/constants/sdk-java'
import { sdkListFields, sdkLists, sdkPascal } from '#api/lib/sdk-languages/model'
import type { DashboardDocsLanguageFacts } from '#api/types/interfaces/dashboard-docs'
import type {
  SdkFile,
  SdkJavaSignature,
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

export const javaResourceName = (namespace: string): string => sdkPascal(namespace)

export const javaCallName = (method: SdkMethodModel): string =>
  `${method.namespace}().${method.call}`

export const javaString = (text: string): string => JSON.stringify(text)

const javaNumber = (value: number): string =>
  Number.isInteger(value) && Math.abs(value) > SDK_JAVA_INT_MAX
    ? `${value}${SDK_JAVA_LONG_MARK}`
    : String(value)

const javaScalar = (value: unknown): string => {
  if (value === null || value === undefined) return SDK_JAVA_NULL
  if (typeof value === 'string') return javaString(value)
  return typeof value === 'number' ? javaNumber(value) : String(value)
}

const listed = (items: unknown[], parts: string[]): string => {
  if (items.includes(null)) throw new Error(SDK_JAVA_NULL_ITEM)
  return `${SDK_JAVA_LIST}.of(${parts.join(', ')})`
}

const javaFlat = (value: unknown): string => {
  if (Array.isArray(value)) return listed(value, value.map(javaFlat))
  if (!isRecord(value)) return javaScalar(value)
  const pairs = Object.entries(value).map(([key, held]) => `${javaString(key)}, ${javaFlat(held)}`)
  return `${SDK_JAVA_BODY}.of(${pairs.join(', ')})`
}

const javaValue = (value: unknown, indent: string): string => {
  const inner = `${indent}${SDK_JAVA_INDENT}`
  if (Array.isArray(value)) {
    const flat = javaFlat(value)
    const simple = value.every((item) => item === null || typeof item !== 'object')
    if (simple && flat.length <= DASHBOARD_DOCS_INLINE_MAX) return flat
    const parts = value.map((item) => `${inner}${javaValue(item, inner)}`)
    return `${SDK_JAVA_LIST}.of(\n${parts.join(',\n')}\n${indent})`
  }
  if (isRecord(value)) {
    const entries = Object.entries(value)
    if (entries.length === 0) return `${SDK_JAVA_BODY}.of()`
    const lines = entries.map(
      ([key, held]) => `${inner}${javaString(key)}, ${javaValue(held, inner)}`,
    )
    return `${SDK_JAVA_BODY}.of(\n${lines.join(',\n')}\n${indent})`
  }
  return javaScalar(value)
}

export const javaExample = (method: SdkMethodModel): string => {
  const { [SDK_ID_FIELD]: id, ...rest } = method.sample
  const named = method.idFirst && typeof id === 'string'
  const input = named ? rest : method.sample
  const head = `${PRODUCT_SLUG}.${javaCallName(method)}`
  const first = named ? [javaString(String(id))] : []
  if (Object.keys(input).length === 0) return `${head}(${first.join(', ')})`
  const flat = `${head}(${[...first, javaFlat(input)].join(', ')})`
  if (flat.length <= SDK_JAVA_EXAMPLE_WIDTH) return flat
  return `${head}(${[...first, javaValue(input, '')].join(', ')})`
}

const takesInput = (method: SdkMethodModel): boolean => method.rest.fields.length > 0

const needsInput = (method: SdkMethodModel): boolean =>
  method.rest.fields.some((field) => field.required)

const signatureOf = (
  method: SdkMethodModel,
  input: boolean,
  idempotent: boolean,
): SdkJavaSignature => ({
  params: [
    ...(method.idFirst ? [SDK_JAVA_ID_PARAM] : []),
    ...(input ? [SDK_JAVA_INPUT_PARAM] : []),
    ...(idempotent ? [SDK_JAVA_IDEMPOTENT_PARAM] : []),
  ],
  args: [
    javaString(method.name),
    javaString(method.verb),
    javaString(method.path),
    method.idFirst ? SDK_JAVA_ID_ARG : SDK_JAVA_NULL,
    input ? SDK_JAVA_INPUT_ARG : SDK_JAVA_NULL,
    idempotent ? SDK_JAVA_IDEMPOTENT_ARG : SDK_JAVA_NULL,
  ],
})

export const javaSignaturesOf = (method: SdkMethodModel): SdkJavaSignature[] => [
  ...(takesInput(method) && needsInput(method) ? [] : [signatureOf(method, false, false)]),
  ...(takesInput(method) ? [signatureOf(method, true, false)] : []),
  ...(method.idempotent ? [signatureOf(method, true, true)] : []),
]

const signatureLines = (method: SdkMethodModel, signature: SdkJavaSignature): string[] => {
  const call = `${SDK_JAVA_INDENT_TWICE}return ${SDK_JAVA_SEND}(${signature.args.join(', ')});`
  return [
    `${SDK_JAVA_INDENT}public ${SDK_JAVA_ANSWER} ${method.call}(${signature.params.join(', ')}) {`,
    ...(call.length <= SDK_JAVA_WIDTH
      ? [call]
      : [
          `${SDK_JAVA_INDENT_TWICE}return ${SDK_JAVA_SEND}(`,
          ...signature.args.map(
            (arg, at) =>
              `${SDK_JAVA_INDENT_TWICE}${SDK_JAVA_INDENT}${arg}${at === signature.args.length - 1 ? '' : ','}`,
          ),
          `${SDK_JAVA_INDENT_TWICE});`,
        ]),
    `${SDK_JAVA_INDENT}}`,
  ]
}

const methodBlocks = (method: SdkMethodModel): string[] => {
  if (SDK_JAVA_TAKEN.includes(method.call)) {
    throw new Error(`${method.name}: ${method.call} ${SDK_JAVA_NAME_TAKEN}`)
  }
  return javaSignaturesOf(method).map((signature) => signatureLines(method, signature).join('\n'))
}

const resourcesPackage = (): string => `${PRODUCT_JAVA_PACKAGE}.${SDK_JAVA_RESOURCES}`

const resourceFile = (namespace: SdkModel['namespaces'][number]): string =>
  [
    `package ${resourcesPackage()};`,
    '',
    'import java.util.Map;',
    `import ${PRODUCT_JAVA_PACKAGE}.${SDK_JAVA_BASE};`,
    `import ${PRODUCT_JAVA_PACKAGE}.${SDK_JAVA_SENDER};`,
    '',
    `public final class ${javaResourceName(namespace.name)} extends ${SDK_JAVA_BASE} {`,
    `${SDK_JAVA_INDENT}public ${javaResourceName(namespace.name)}(${SDK_JAVA_SENDER} ${SDK_JAVA_SENDER_ARG}) {`,
    `${SDK_JAVA_INDENT_TWICE}super(${SDK_JAVA_SENDER_ARG});`,
    `${SDK_JAVA_INDENT}}`,
    '',
    namespace.methods.flatMap(methodBlocks).join('\n\n'),
    '}',
    '',
  ].join('\n')

const sortedNames = (model: SdkModel): string[] =>
  model.namespaces.map((namespace) => javaResourceName(namespace.name)).toSorted()

const clientResourcesFile = (model: SdkModel): string =>
  [
    `package ${PRODUCT_JAVA_PACKAGE};`,
    '',
    ...sortedNames(model).map((name) => `import ${resourcesPackage()}.${name};`),
    '',
    `public abstract class ${SDK_JAVA_FILES.CLIENT_RESOURCES} {`,
    ...model.namespaces.map(
      (namespace) =>
        `${SDK_JAVA_INDENT}private ${javaResourceName(namespace.name)} ${namespace.name};`,
    ),
    '',
    `${SDK_JAVA_INDENT}${SDK_JAVA_FILES.CLIENT_RESOURCES}() {`,
    `${SDK_JAVA_INDENT}}`,
    '',
    `${SDK_JAVA_INDENT}final void ${SDK_JAVA_BIND}(${SDK_JAVA_SENDER} ${SDK_JAVA_SENDER_ARG}) {`,
    ...model.namespaces.map(
      (namespace) =>
        `${SDK_JAVA_INDENT_TWICE}${namespace.name} = new ${javaResourceName(namespace.name)}(${SDK_JAVA_SENDER_ARG});`,
    ),
    `${SDK_JAVA_INDENT}}`,
    '',
    model.namespaces
      .map((namespace) =>
        [
          `${SDK_JAVA_INDENT}public final ${javaResourceName(namespace.name)} ${namespace.name}() {`,
          `${SDK_JAVA_INDENT_TWICE}return ${namespace.name};`,
          `${SDK_JAVA_INDENT}}`,
        ].join('\n'),
      )
      .join('\n\n'),
    '}',
    '',
  ].join('\n')

const javaCodes = (): [string, string][] =>
  Object.entries(OPENSEND_ERROR_CODES).filter(([, code]) => code !== OPENSEND_ERROR_CODES.BROWSER)

const textConstant = (name: string, value: string): string =>
  `${SDK_JAVA_INDENT}static final ${SDK_JAVA_TEXT} ${name} = ${javaString(value)};`

const wholeConstant = (name: string, value: number): string =>
  `${SDK_JAVA_INDENT}static final ${SDK_JAVA_WHOLE} ${name} = ${value};`

const javaArguments = (items: string[]): string => items.join(', ')

const listsLines = (model: SdkModel): string[] => {
  const entries = sdkLists(model).map(
    (method) =>
      `${SDK_JAVA_INDENT_TWICE}Map.entry(${javaString(method.name)}, List.of(${javaArguments(sdkListFields(method).map(javaString))}))`,
  )
  return [
    `${SDK_JAVA_INDENT}static final Map<String, List<String>> LISTS = Map.ofEntries(`,
    entries.join(',\n'),
    `${SDK_JAVA_INDENT});`,
  ]
}

const constantLines = (model: SdkModel): string[] => [
  textConstant('VERSION', SDK_JAVA_VERSION),
  textConstant('SIGNATURE_HEADER', DASHBOARD_WEBHOOK_SIGNATURE_HEADER),
  textConstant('NAME', PRODUCT_NAME),
  textConstant('AGENT', SDK_JAVA_AGENT),
  textConstant('DEFAULT_URL', PRODUCT_API_URL),
  textConstant('KEY_ENV', OPENSEND_KEY_ENV),
  textConstant('URL_ENV', OPENSEND_URL_ENV),
  textConstant('REQUEST_ID_HEADER', OPENSEND_REQUEST_ID_HEADER),
  textConstant('IDEMPOTENCY_HEADER', OPENSEND_IDEMPOTENCY_HEADER),
  wholeConstant('TIMEOUT_SECONDS', OPENSEND_TIMEOUT_MS / OPENSEND_MS_PER_SECOND),
  wholeConstant('TOLERANCE_SECONDS', OPENSEND_SIGNATURE_TOLERANCE_S),
  wholeConstant('RETRIES_MAX', OPENSEND_RETRIES_MAX),
  wholeConstant('RETRY_BASE_MS', OPENSEND_RETRY_BASE_MS),
  wholeConstant('RETRY_WAIT_MAX_MS', OPENSEND_RETRY_WAIT_MAX_MS),
  textConstant('RETRY_AFTER_HEADER', OPENSEND_RETRY_AFTER_HEADER),
  `${SDK_JAVA_INDENT}static final Set<Integer> RETRY_STATUSES = Set.of(${javaArguments(OPENSEND_RETRY_STATUSES.map(String))});`,
  `${SDK_JAVA_INDENT}static final int RATE_LIMITED = ${OPENSEND_RATE_LIMITED};`,
  `${SDK_JAVA_INDENT}static final Set<String> SAFE_VERBS = Set.of(${javaArguments(OPENSEND_SAFE_VERBS.map(javaString))});`,
  wholeConstant('PAGE_LIMIT', OPENSEND_PAGE_LIMIT),
  ...javaCodes().map(([name, code]) => textConstant(`${name}_CODE`, code)),
  textConstant('NETWORK_MESSAGE', OPENSEND_NETWORK_MESSAGE),
  textConstant('TIMEOUT_MESSAGE', OPENSEND_TIMEOUT_MESSAGE),
  textConstant('ABORTED_MESSAGE', OPENSEND_ABORTED_MESSAGE),
  textConstant('UNEXPECTED_MESSAGE', OPENSEND_UNEXPECTED_MESSAGE),
  textConstant('INVALID_ADDRESS_MESSAGE', OPENSEND_INVALID_ADDRESS),
  textConstant('INVALID_KEY_MESSAGE', OPENSEND_INVALID_KEY),
  textConstant('NO_SECRET_MESSAGE', OPENSEND_SIGNATURE_NO_SECRET),
  textConstant('SIGNATURE_MISSING_MESSAGE', OPENSEND_SIGNATURE_MISSING),
  textConstant('SIGNATURE_OLD_MESSAGE', OPENSEND_SIGNATURE_OLD),
  textConstant('SIGNATURE_WRONG_MESSAGE', OPENSEND_SIGNATURE_WRONG),
  textConstant('SIGNATURE_BODY_MESSAGE', OPENSEND_SIGNATURE_BODY),
  ...listsLines(model),
]

const constantsFile = (model: SdkModel): string =>
  [
    `package ${PRODUCT_JAVA_PACKAGE};`,
    '',
    'import java.util.List;',
    'import java.util.Map;',
    'import java.util.Set;',
    '',
    `final class ${SDK_JAVA_FILES.CONSTANTS} {`,
    ...constantLines(model),
    '',
    `${SDK_JAVA_INDENT}private ${SDK_JAVA_FILES.CONSTANTS}() {`,
    `${SDK_JAVA_INDENT}}`,
    '}',
    '',
  ].join('\n')

const sourceFile = (name: string): string => `${SDK_JAVA_SOURCE}/${name}${SDK_JAVA_EXTENSION}`

const javaFiles = (model: SdkModel): SdkFile[] => [
  { path: sourceFile(SDK_JAVA_FILES.CONSTANTS), content: constantsFile(model) },
  { path: sourceFile(SDK_JAVA_FILES.CLIENT_RESOURCES), content: clientResourcesFile(model) },
  ...model.namespaces.map((namespace) => ({
    path: sourceFile(`${SDK_JAVA_RESOURCES}/${javaResourceName(namespace.name)}`),
    content: resourceFile(namespace),
  })),
]

const javaFacts = (): DashboardDocsLanguageFacts => ({
  package: PRODUCT_MAVEN_PACKAGE,
  module: PRODUCT_JAVA_PACKAGE,
  version: SDK_JAVA_VERSION,
  floor: SDK_JAVA_FLOOR,
  keyEnv: OPENSEND_KEY_ENV,
  urlEnv: OPENSEND_URL_ENV,
  timeoutSeconds: OPENSEND_TIMEOUT_MS / OPENSEND_MS_PER_SECOND,
  toleranceSeconds: OPENSEND_SIGNATURE_TOLERANCE_S,
  signatureHeader: DASHBOARD_WEBHOOK_SIGNATURE_HEADER,
  codes: javaCodes().map(([, code]) => ({
    code,
    message:
      SDK_JAVA_CODE_DETAILS[code] ??
      DASHBOARD_DOCS_SDK_CODES[code as keyof typeof DASHBOARD_DOCS_SDK_CODES],
  })),
})

export const javaLanguage: SdkLanguage = {
  id: SDK_LANGUAGE_IDS.JAVA,
  root: SDK_JAVA_ROOT,
  files: javaFiles,
  example: javaExample,
  facts: javaFacts,
}

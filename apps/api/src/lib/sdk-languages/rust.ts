import { DASHBOARD_CAMEL_HUMP } from '#api/constants/dashboard'
import {
  DASHBOARD_DOCS_INLINE_MAX,
  DASHBOARD_DOCS_SDK_CODES,
} from '#api/constants/dashboard-docs'
import { DASHBOARD_WEBHOOK_SIGNATURE_HEADER } from '#api/constants/dashboard-webhooks'
import {
  PRODUCT_API_URL,
  PRODUCT_CRATE,
  PRODUCT_NAME,
  PRODUCT_SLUG,
} from '#api/constants/product-config'
import { SDK_ID_FIELD, SDK_LANGUAGE_IDS } from '#api/constants/sdk-languages'
import {
  SDK_RUST_AGENT,
  SDK_RUST_ANSWER,
  SDK_RUST_CLIENT,
  SDK_RUST_CODE_DETAILS,
  SDK_RUST_CONTROL_BELOW,
  SDK_RUST_DELETE,
  SDK_RUST_ERROR,
  SDK_RUST_ESCAPES,
  SDK_RUST_EXAMPLE_WIDTH,
  SDK_RUST_EXTENSION,
  SDK_RUST_FILES,
  SDK_RUST_FLOOR,
  SDK_RUST_HEX,
  SDK_RUST_ID_ARG,
  SDK_RUST_ID_PARAM,
  SDK_RUST_IDEMPOTENT,
  SDK_RUST_IDEMPOTENT_ARG,
  SDK_RUST_IDEMPOTENT_PARAM,
  SDK_RUST_INDENT,
  SDK_RUST_INDENT_TWICE,
  SDK_RUST_INPUT_ARG,
  SDK_RUST_INPUT_OPTIONAL_ARG,
  SDK_RUST_INPUT_OPTIONAL_PARAM,
  SDK_RUST_INPUT_PARAM,
  SDK_RUST_JSON,
  SDK_RUST_MODULE,
  SDK_RUST_NONE,
  SDK_RUST_NULL,
  SDK_RUST_RESULT,
  SDK_RUST_ROOT,
  SDK_RUST_SEND,
  SDK_RUST_SOURCE,
  SDK_RUST_VERSION,
} from '#api/constants/sdk-rust'
import { sdkListFields, sdkLists, sdkPascal } from '#api/lib/sdk-languages/model'
import type { DashboardDocsLanguageFacts } from '#api/types/interfaces/dashboard-docs'
import type {
  SdkFile,
  SdkLanguage,
  SdkMethodModel,
  SdkModel,
  SdkRustSignature,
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

const snake = (name: string): string => name.replace(DASHBOARD_CAMEL_HUMP, '_$1').toLowerCase()

export const rustResourceName = (namespace: string): string => sdkPascal(namespace)

export const rustGroupName = (namespace: string): string => snake(namespace)

export const rustMethodName = (call: string): string => snake(call)

export const rustCallName = (method: SdkMethodModel): string =>
  `${rustGroupName(method.namespace)}().${rustMethodName(method.call)}`

const escaped = (letter: string): string => {
  const known = SDK_RUST_ESCAPES[letter]
  if (known !== undefined) return known
  const code = letter.codePointAt(0) ?? 0
  const hidden = code < SDK_RUST_CONTROL_BELOW || code === SDK_RUST_DELETE
  return hidden ? `\\u{${code.toString(SDK_RUST_HEX)}}` : letter
}

export const rustString = (text: string): string => `"${[...text].map(escaped).join('')}"`

const rustScalar = (value: unknown): string => {
  if (value === null || value === undefined) return SDK_RUST_NULL
  return typeof value === 'string' ? rustString(value) : String(value)
}

const rustFlat = (value: unknown): string => {
  if (Array.isArray(value)) return `[${value.map(rustFlat).join(', ')}]`
  if (!isRecord(value)) return rustScalar(value)
  const pairs = Object.entries(value).map(([key, held]) => `${rustString(key)}: ${rustFlat(held)}`)
  return pairs.length === 0 ? '{}' : `{${pairs.join(', ')}}`
}

const rustValue = (value: unknown, indent: string): string => {
  const inner = `${indent}${SDK_RUST_INDENT}`
  if (Array.isArray(value)) {
    const flat = rustFlat(value)
    const simple = value.every((item) => item === null || typeof item !== 'object')
    if (value.length === 0 || (simple && flat.length <= DASHBOARD_DOCS_INLINE_MAX)) return flat
    return `[\n${value.map((item) => `${inner}${rustValue(item, inner)},`).join('\n')}\n${indent}]`
  }
  if (isRecord(value)) {
    const entries = Object.entries(value)
    if (entries.length === 0) return '{}'
    const lines = entries.map(
      ([key, held]) => `${inner}${rustString(key)}: ${rustValue(held, inner)},`,
    )
    return `{\n${lines.join('\n')}\n${indent}}`
  }
  return rustScalar(value)
}

const takesInput = (method: SdkMethodModel): boolean => method.rest.fields.length > 0

const needsInput = (method: SdkMethodModel): boolean =>
  method.rest.fields.some((field) => field.required)

export const rustExample = (method: SdkMethodModel): string => {
  const { [SDK_ID_FIELD]: id, ...rest } = method.sample
  const input = method.idFirst ? rest : method.sample
  const head = `let ${SDK_RUST_RESULT} = ${PRODUCT_SLUG}.${rustCallName(method)}`
  const first = method.idFirst ? [rustString(typeof id === 'string' ? id : '')] : []
  const given = Object.keys(input).length > 0
  if (!takesInput(method)) return `${head}(${first.join(', ')})?;`
  if (!given) return `${head}(${[...first, needsInput(method) ? `${SDK_RUST_JSON}({})` : SDK_RUST_NONE].join(', ')})?;`
  const flat = `${head}(${[...first, `${SDK_RUST_JSON}(${rustFlat(input)})`].join(', ')})?;`
  if (flat.length <= SDK_RUST_EXAMPLE_WIDTH) return flat
  return `${head}(${[...first, `${SDK_RUST_JSON}(${rustValue(input, '')})`].join(', ')})?;`
}

const inputParam = (method: SdkMethodModel): string[] => {
  if (!takesInput(method)) return []
  return [needsInput(method) ? SDK_RUST_INPUT_PARAM : SDK_RUST_INPUT_OPTIONAL_PARAM]
}

const inputArg = (method: SdkMethodModel): string => {
  if (!takesInput(method)) return SDK_RUST_NONE
  return needsInput(method) ? SDK_RUST_INPUT_ARG : SDK_RUST_INPUT_OPTIONAL_ARG
}

const signatureOf = (method: SdkMethodModel, idempotent: boolean): SdkRustSignature => ({
  name: `${rustMethodName(method.call)}${idempotent ? SDK_RUST_IDEMPOTENT : ''}`,
  params: [
    ...(method.idFirst ? [SDK_RUST_ID_PARAM] : []),
    ...inputParam(method),
    ...(idempotent ? [SDK_RUST_IDEMPOTENT_PARAM] : []),
  ],
  args: [
    rustString(method.name),
    rustString(method.verb),
    rustString(method.path),
    method.idFirst ? SDK_RUST_ID_ARG : SDK_RUST_NONE,
    inputArg(method),
    idempotent ? SDK_RUST_IDEMPOTENT_ARG : SDK_RUST_NONE,
  ],
})

export const rustSignaturesOf = (method: SdkMethodModel): SdkRustSignature[] => [
  signatureOf(method, false),
  ...(method.idempotent ? [signatureOf(method, true)] : []),
]

const signatureLines = (signature: SdkRustSignature): string =>
  [
    `${SDK_RUST_INDENT}pub fn ${signature.name}(${['&self', ...signature.params].join(', ')}) -> ${SDK_RUST_ANSWER} {`,
    `${SDK_RUST_INDENT_TWICE}self.client.${SDK_RUST_SEND}(${signature.args.join(', ')})`,
    `${SDK_RUST_INDENT}}`,
  ].join('\n')

const resourceFile = (namespace: SdkModel['namespaces'][number]): string =>
  [
    'use serde_json::Value;',
    '',
    `use crate::client::${SDK_RUST_CLIENT};`,
    `use crate::error::${SDK_RUST_ERROR};`,
    '',
    '#[derive(Clone, Copy, Debug)]',
    `pub struct ${rustResourceName(namespace.name)}<'a> {`,
    `${SDK_RUST_INDENT}client: &'a ${SDK_RUST_CLIENT},`,
    '}',
    '',
    `impl<'a> ${rustResourceName(namespace.name)}<'a> {`,
    `${SDK_RUST_INDENT}pub(crate) fn new(client: &'a ${SDK_RUST_CLIENT}) -> Self {`,
    `${SDK_RUST_INDENT_TWICE}Self { client }`,
    `${SDK_RUST_INDENT}}`,
    '',
    namespace.methods.flatMap(rustSignaturesOf).map(signatureLines).join('\n\n'),
    '}',
    '',
  ].join('\n')

const indexFile = (model: SdkModel): string =>
  [
    ...model.namespaces.map((namespace) => `mod ${rustGroupName(namespace.name)};`),
    '',
    ...model.namespaces.map(
      (namespace) =>
        `pub use ${rustGroupName(namespace.name)}::${rustResourceName(namespace.name)};`,
    ),
    '',
    `use crate::client::${SDK_RUST_CLIENT};`,
    '',
    `impl ${SDK_RUST_CLIENT} {`,
    model.namespaces
      .map((namespace) =>
        [
          `${SDK_RUST_INDENT}pub fn ${rustGroupName(namespace.name)}(&self) -> ${rustResourceName(namespace.name)}<'_> {`,
          `${SDK_RUST_INDENT_TWICE}${rustResourceName(namespace.name)}::new(self)`,
          `${SDK_RUST_INDENT}}`,
        ].join('\n'),
      )
      .join('\n\n'),
    '}',
    '',
  ].join('\n')

const rustCodes = (): [string, string][] =>
  Object.entries(OPENSEND_ERROR_CODES).filter(
    ([, code]) => code !== OPENSEND_ERROR_CODES.ABORTED && code !== OPENSEND_ERROR_CODES.BROWSER,
  )

const textConstant = (name: string, value: string): string =>
  `pub(crate) const ${name}: &str = ${rustString(value)};`

const wholeConstant = (name: string, value: number): string =>
  `pub(crate) const ${name}: u64 = ${value};`

const rustList = (items: string[]): string => `[${items.join(', ')}]`

const listsLines = (model: SdkModel): string[] => [
  'pub(crate) const LISTS: &[(&str, &[&str])] = &[',
  ...sdkLists(model).map(
    (method) =>
      `${SDK_RUST_INDENT}(${rustString(method.name)}, &${rustList(sdkListFields(method).map(rustString))}),`,
  ),
  '];',
]

const constantsFile = (model: SdkModel): string =>
  [
    textConstant('VERSION', SDK_RUST_VERSION),
    textConstant('SIGNATURE_HEADER', DASHBOARD_WEBHOOK_SIGNATURE_HEADER),
    textConstant('NAME', PRODUCT_NAME),
    textConstant('AGENT', SDK_RUST_AGENT),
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
    `pub(crate) const RETRY_STATUSES: [u16; ${OPENSEND_RETRY_STATUSES.length}] = ${rustList(OPENSEND_RETRY_STATUSES.map(String))};`,
    `pub(crate) const RATE_LIMITED: u16 = ${OPENSEND_RATE_LIMITED};`,
    `pub(crate) const SAFE_VERBS: [&str; ${OPENSEND_SAFE_VERBS.length}] = ${rustList(OPENSEND_SAFE_VERBS.map(rustString))};`,
    wholeConstant('PAGE_LIMIT', OPENSEND_PAGE_LIMIT),
    ...rustCodes().map(([name, code]) => textConstant(`${name}_CODE`, code)),
    textConstant('NETWORK_MESSAGE', OPENSEND_NETWORK_MESSAGE),
    textConstant('TIMEOUT_MESSAGE', OPENSEND_TIMEOUT_MESSAGE),
    textConstant('UNEXPECTED_MESSAGE', OPENSEND_UNEXPECTED_MESSAGE),
    textConstant('INVALID_ADDRESS_MESSAGE', OPENSEND_INVALID_ADDRESS),
    textConstant('INVALID_KEY_MESSAGE', OPENSEND_INVALID_KEY),
    textConstant('NO_SECRET_MESSAGE', OPENSEND_SIGNATURE_NO_SECRET),
    textConstant('SIGNATURE_MISSING_MESSAGE', OPENSEND_SIGNATURE_MISSING),
    textConstant('SIGNATURE_OLD_MESSAGE', OPENSEND_SIGNATURE_OLD),
    textConstant('SIGNATURE_WRONG_MESSAGE', OPENSEND_SIGNATURE_WRONG),
    textConstant('SIGNATURE_BODY_MESSAGE', OPENSEND_SIGNATURE_BODY),
    ...listsLines(model),
    '',
  ].join('\n')

const sourceFile = (name: string): string => `${SDK_RUST_SOURCE}/${name}${SDK_RUST_EXTENSION}`

const rustFiles = (model: SdkModel): SdkFile[] => [
  { path: sourceFile(SDK_RUST_FILES.CONSTANTS), content: constantsFile(model) },
  {
    path: sourceFile(`${SDK_RUST_FILES.RESOURCES}/${SDK_RUST_FILES.INDEX}`),
    content: indexFile(model),
  },
  ...model.namespaces.map((namespace) => ({
    path: sourceFile(`${SDK_RUST_FILES.RESOURCES}/${rustGroupName(namespace.name)}`),
    content: resourceFile(namespace),
  })),
]

const rustFacts = (): DashboardDocsLanguageFacts => ({
  package: PRODUCT_CRATE,
  module: SDK_RUST_MODULE,
  version: SDK_RUST_VERSION,
  floor: SDK_RUST_FLOOR,
  keyEnv: OPENSEND_KEY_ENV,
  urlEnv: OPENSEND_URL_ENV,
  timeoutSeconds: OPENSEND_TIMEOUT_MS / OPENSEND_MS_PER_SECOND,
  toleranceSeconds: OPENSEND_SIGNATURE_TOLERANCE_S,
  signatureHeader: DASHBOARD_WEBHOOK_SIGNATURE_HEADER,
  codes: rustCodes().map(([, code]) => ({
    code,
    message:
      SDK_RUST_CODE_DETAILS[code] ??
      DASHBOARD_DOCS_SDK_CODES[code as keyof typeof DASHBOARD_DOCS_SDK_CODES],
  })),
})

export const rustLanguage: SdkLanguage = {
  id: SDK_LANGUAGE_IDS.RUST,
  root: SDK_RUST_ROOT,
  files: rustFiles,
  example: rustExample,
  facts: rustFacts,
}

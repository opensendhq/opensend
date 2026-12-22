import { PRODUCT_CRATE, PRODUCT_SLUG } from '#api/constants/product-config'
import { SDK_FOLDER } from '#api/constants/sdk-languages'
import type { SdkRustFiles } from '#api/types/interfaces/sdk-languages'

export const SDK_RUST_VERSION: string = '1.2.0'

export const SDK_RUST_FLOOR: string = '1.88'

export const SDK_RUST_EDITION: string = '2021'

export const SDK_RUST_ROOT: string = `${SDK_FOLDER}/rust`

export const SDK_RUST_SOURCE: string = `${SDK_RUST_ROOT}/src`

export const SDK_RUST_MANIFEST: string = 'Cargo.toml'

export const SDK_RUST_EXTENSION: string = '.rs'

export const SDK_RUST_MODULE: string = PRODUCT_CRATE

export const SDK_RUST_CLIENT: string = 'Client'

export const SDK_RUST_ERROR: string = 'Error'

export const SDK_RUST_WEBHOOK: string = 'webhook'

export const SDK_RUST_FILES: SdkRustFiles = {
  CONSTANTS: 'constants',
  RESOURCES: 'resources',
  INDEX: 'mod',
}

export const SDK_RUST_DEPENDENCIES: string[] = ['hmac', 'serde_json', 'sha2', 'ureq']

export const SDK_RUST_SEND: string = 'transmit'

export const SDK_RUST_IDEMPOTENT: string = '_idempotent'

export const SDK_RUST_AGENT: string = `${PRODUCT_SLUG}-rust/${SDK_RUST_VERSION}`

export const SDK_RUST_INDENT: string = '    '

export const SDK_RUST_INDENT_TWICE: string = `${SDK_RUST_INDENT}${SDK_RUST_INDENT}`

export const SDK_RUST_EXAMPLE_WIDTH: number = 80

export const SDK_RUST_RESULT: string = 'result'

export const SDK_RUST_NONE: string = 'None'

export const SDK_RUST_NULL: string = 'null'

export const SDK_RUST_JSON: string = 'json!'

export const SDK_RUST_ANSWER: string = 'Result<Value, Error>'

export const SDK_RUST_ID_PARAM: string = 'id: &str'

export const SDK_RUST_INPUT_PARAM: string = 'input: Value'

export const SDK_RUST_INPUT_OPTIONAL_PARAM: string = 'input: impl Into<Option<Value>>'

export const SDK_RUST_IDEMPOTENT_PARAM: string = 'idempotency_key: &str'

export const SDK_RUST_ID_ARG: string = 'Some(id)'

export const SDK_RUST_INPUT_ARG: string = 'Some(input)'

export const SDK_RUST_INPUT_OPTIONAL_ARG: string = 'input.into()'

export const SDK_RUST_IDEMPOTENT_ARG: string = 'Some(idempotency_key)'

export const SDK_RUST_ESCAPES: Record<string, string> = {
  '"': '\\"',
  '\\': '\\\\',
  '\n': '\\n',
  '\r': '\\r',
  '\t': '\\t',
}

export const SDK_RUST_CONTROL_BELOW: number = 0x20

export const SDK_RUST_DELETE: number = 0x7f

export const SDK_RUST_HEX: number = 16

export const SDK_RUST_CODE_DETAILS: Record<string, string> = {
  invalid_option:
    'A setting of the client or a value of a call is wrong: an address that is not https, a timeout that is not above 0, a `max_retries` above 10, or an input that is not a JSON object. `each` says the same when it is given something that is not a list call of the client, or a list input with `before`.',
}

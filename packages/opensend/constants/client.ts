import type {
  OpenSendErrorCodes,
  OpenSendPageFields,
} from '#opensend/types/interfaces/client'

export const OPENSEND_VERSION: string = '1.11.0'

export const OPENSEND_AGENT: string = `opensend-node/${OPENSEND_VERSION}`

export const OPENSEND_KEY_ENV: string = 'OPENSEND_API_KEY'

export const OPENSEND_URL_ENV: string = 'OPENSEND_API_URL'

export const OPENSEND_DEFAULT_URL: string = 'https://api.opensend.sh'

export const OPENSEND_TIMEOUT_MS: number = 30_000

export const OPENSEND_RETRIES: number = 0

export const OPENSEND_RETRIES_MAX: number = 10

export const OPENSEND_INVALID_RETRIES: string =
  'Give maxRetries as a whole number from 0 to 10.'

export const OPENSEND_RETRY_BASE_MS: number = 500

export const OPENSEND_RETRY_WAIT_MAX_MS: number = 30_000

export const OPENSEND_RETRY_AFTER_HEADER: string = 'retry-after'

export const OPENSEND_RETRY_STATUSES: readonly number[] = [429, 500, 502, 503, 504]

export const OPENSEND_RATE_LIMITED: number = 429

export const OPENSEND_SAFE_VERBS: readonly string[] = ['GET']

export const OPENSEND_SECONDS_ONLY: RegExp = /^\d+$/

export const OPENSEND_PAGE_LIMIT: number = 100

export const OPENSEND_PAGE_FIELDS: OpenSendPageFields = {
  AFTER: 'after',
  CURSOR: 'cursor',
  OFFSET: 'offset',
  LIMIT: 'limit',
  BEFORE: 'before',
}

export const OPENSEND_METHOD_KEY: symbol = Symbol.for('@open-send/sdk.method')

export const OPENSEND_NOT_A_LIST: string =
  'each() takes a list call of this client, such as client.contacts.list, without before.'

export const OPENSEND_BODY_VERBS: readonly string[] = ['POST', 'PATCH', 'PUT']

export const OPENSEND_PATH_PARAM: RegExp = /:([A-Za-z][A-Za-z0-9]*)/g

export const OPENSEND_TRAILING_SLASHES: RegExp = /\/+$/

export const OPENSEND_ID_FIELD: string = 'id'

export const OPENSEND_ID_PARAM: string = ':id'

export const OPENSEND_JSON_TYPE: string = 'application/json'

export const OPENSEND_IDEMPOTENCY_HEADER: string = 'idempotency-key'

export const OPENSEND_REQUEST_ID_HEADER: string = 'x-request-id'

export const OPENSEND_TIMEOUT_NAME: string = 'TimeoutError'

export const OPENSEND_ERROR_NAME: string = 'OpenSendError'

export const OPENSEND_ERROR_CODES: OpenSendErrorCodes = {
  MISSING_KEY: 'missing_api_key',
  MISSING_PARAMETER: 'missing_parameter',
  NETWORK: 'network_error',
  TIMEOUT: 'timeout',
  UNEXPECTED: 'unexpected_response',
  INVALID_SIGNATURE: 'invalid_signature',
  ABORTED: 'aborted',
  INVALID_OPTION: 'invalid_option',
  BROWSER: 'browser_refused',
}

export const OPENSEND_MISSING_KEY: string =
  'Give an API key: new OpenSend(key), or set OPENSEND_API_KEY.'

export const OPENSEND_NETWORK_MESSAGE: string = 'The API could not be reached.'

export const OPENSEND_TIMEOUT_MESSAGE: string = 'The API did not answer in time.'

export const OPENSEND_UNEXPECTED_MESSAGE: string = 'The API answered with something unexpected.'

export const OPENSEND_ABORTED_MESSAGE: string = 'The call was given up before the API answered.'

export const OPENSEND_INVALID_ADDRESS: string =
  'Give the API an address that starts with https://, or http:// on this computer.'

export const OPENSEND_INVALID_TIMEOUT: string =
  'Give timeoutMs as a whole number of milliseconds, from 1 to 2147483647.'

export const OPENSEND_KEY_PATTERN: RegExp = /^[\x21-\x7e]+$/

export const OPENSEND_HEADER_TEXT: RegExp = /^[\x20-\x7e\u0080-\uffff]*$/

export const OPENSEND_INVALID_IDEMPOTENCY: string =
  'Give idempotencyKey without a line break or any other control character.'

export const OPENSEND_REQUEST_OPTIONS: string[] = ['idempotencyKey', 'signal', 'timeoutMs']

export const OPENSEND_INVALID_KEY: string =
  'The API key holds a character a request header cannot carry, such as a space, a line break or an invisible character. Copy it again from the dashboard.'

export const OPENSEND_REDIRECT: RequestRedirect = 'manual'

export const OPENSEND_REDIRECT_STATUSES: number[] = [301, 302, 303, 307, 308]

export const OPENSEND_REDIRECT_MESSAGE: string =
  'The API answered with a redirect, which the client does not follow, so the key never goes to another address. Check baseUrl or OPENSEND_API_URL.'

export const OPENSEND_INVALID_TOLERANCE: string =
  'Give toleranceSeconds as a number of 0 or more, and now as a number of milliseconds.'

export const OPENSEND_HTTPS_SCHEME: string = 'https:'

export const OPENSEND_HTTP_SCHEME: string = 'http:'

export const OPENSEND_LOOPBACK_NAMES: string[] = ['localhost', '127.0.0.1', '[::1]']

export const OPENSEND_TIMEOUT_MAX: number = 2_147_483_647

export const OPENSEND_BROWSER_GLOBALS: string[] = ['window', 'document']

export const OPENSEND_BROWSER_REFUSED: string =
  'The SDK runs on a server. In a web page anyone could read your API key, so call your own server from the page and the SDK from there.'

export const OPENSEND_SIGNATURE_NO_SECRET: string =
  'No signing secret was given, so the signature cannot be checked. Pass the secret of your webhook endpoint.'

export const opensendMissingParameter = (name: string, method: string): string =>
  `${method} needs ${name}.`

export const opensendIdNotText = (name: string, method: string): string =>
  `${method} needs ${name} as text when its fields come second.`

export const OPENSEND_DOT_SEGMENTS: string[] = ['.', '..']

export const opensendDotParameter = (name: string, method: string): string =>
  `${method} cannot take . or .. as ${name}.`

export const OPENSEND_SIGNATURE_HEADER: string = 'opensend-signature'

export const OPENSEND_SIGNATURE_TIME: string = 't'

export const OPENSEND_SIGNATURE_VERSION: string = 'v1'

export const OPENSEND_SIGNATURE_PART: string = ','

export const OPENSEND_SIGNATURE_PAIR: string = '='

export const OPENSEND_SIGNATURE_TOLERANCE_S: number = 300

export const OPENSEND_MS_PER_SECOND: number = 1000

export const OPENSEND_HMAC: HmacImportParams = { name: 'HMAC', hash: 'SHA-256' }

export const OPENSEND_HMAC_USES: KeyUsage[] = ['sign']

export const OPENSEND_HEX_RADIX: number = 16

export const OPENSEND_HEX_PAD: number = 2

export const OPENSEND_SIGNATURE_MISSING: string =
  'The webhook has no signature, or one that cannot be read.'

export const OPENSEND_SIGNATURE_OLD: string =
  'The webhook is too old, or the clocks are too far apart.'

export const OPENSEND_SIGNATURE_WRONG: string =
  'The signature does not match: the secret is wrong or the body was changed.'

export const OPENSEND_SIGNATURE_BODY: string = 'The webhook body is not the JSON of an event.'

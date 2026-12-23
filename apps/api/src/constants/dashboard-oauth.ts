import { DASHBOARD_KEY_ACCESS } from '#api/constants/dashboard-sets'
import { PRODUCT_NAME } from '#api/constants/product-config'
import type {
  DashboardOauthErrorCodes,
  DashboardOauthParams,
} from '#api/types/interfaces/dashboard-oauth'
import type { DashboardKeyAccessLevel } from '#api/types/types/dashboard-sets'

export const DASHBOARD_OAUTH_ERRORS: DashboardOauthErrorCodes = {
  INVALID_REQUEST: 'invalid_request',
  INVALID_CLIENT: 'invalid_client',
  INVALID_GRANT: 'invalid_grant',
  UNSUPPORTED_GRANT_TYPE: 'unsupported_grant_type',
  UNSUPPORTED_RESPONSE_TYPE: 'unsupported_response_type',
  INVALID_SCOPE: 'invalid_scope',
  ACCESS_DENIED: 'access_denied',
  INVALID_REDIRECT_URI: 'invalid_redirect_uri',
  INVALID_CLIENT_METADATA: 'invalid_client_metadata',
  TEMPORARILY_UNAVAILABLE: 'temporarily_unavailable',
}

export const DASHBOARD_OAUTH_PARAMS: DashboardOauthParams = {
  RESPONSE_TYPE: 'response_type',
  CLIENT_ID: 'client_id',
  REDIRECT_URI: 'redirect_uri',
  STATE: 'state',
  CODE_CHALLENGE: 'code_challenge',
  CODE_CHALLENGE_METHOD: 'code_challenge_method',
  SCOPE: 'scope',
  CODE: 'code',
  CODE_VERIFIER: 'code_verifier',
  GRANT_TYPE: 'grant_type',
  ERROR: 'error',
  ERROR_DESCRIPTION: 'error_description',
  REQUEST: 'request',
}

export const DASHBOARD_OAUTH_REQUEST_TTL_MS: number = 600_000

export const DASHBOARD_OAUTH_GRANT_TTL_MS: number = 300_000

export const DASHBOARD_OAUTH_CODE_PREFIX: string = 'code_'

export const DASHBOARD_OAUTH_CLIENT_PURPOSE: string = 'oauth-client:'

export const DASHBOARD_OAUTH_REQUEST_PURPOSE: string = 'oauth-request:'

export const DASHBOARD_OAUTH_SEPARATOR: string = '.'

export const DASHBOARD_OAUTH_RESPONSE_TYPE: string = 'code'

export const DASHBOARD_OAUTH_GRANT_TYPE: string = 'authorization_code'

export const DASHBOARD_OAUTH_PKCE_METHOD: string = 'S256'

export const DASHBOARD_OAUTH_AUTH_METHOD: string = 'none'

export const DASHBOARD_OAUTH_TOKEN_TYPE: string = 'Bearer'

export const DASHBOARD_OAUTH_BEARER_METHOD: string = 'header'

export const DASHBOARD_OAUTH_SCOPES: string[] = [
  DASHBOARD_KEY_ACCESS.FULL,
  DASHBOARD_KEY_ACCESS.SENDING,
]

export const DASHBOARD_OAUTH_DEFAULT_ACCESS: DashboardKeyAccessLevel = DASHBOARD_KEY_ACCESS.FULL

export const DASHBOARD_OAUTH_REMOTE_ACCESS: DashboardKeyAccessLevel = DASHBOARD_KEY_ACCESS.SENDING

export const DASHBOARD_OAUTH_LOOPBACK_HOSTS: string[] = ['127.0.0.1', 'localhost', '[::1]']

export const DASHBOARD_OAUTH_HTTP: string = 'http:'

export const DASHBOARD_OAUTH_HTTPS: string = 'https:'

export const DASHBOARD_OAUTH_UNSAFE_SCHEMES: string[] = [
  'javascript:',
  'data:',
  'vbscript:',
  'file:',
  'blob:',
  'about:',
  'ftp:',
  'ws:',
  'wss:',
]

export const DASHBOARD_OAUTH_REDIRECTS_MAX: number = 10

export const DASHBOARD_OAUTH_REDIRECT_MAX: number = 2048

export const DASHBOARD_OAUTH_SHOWN_MAX: number = 120

export const DASHBOARD_OAUTH_SHOWN_CUT: string = '...'

export const DASHBOARD_OAUTH_SHOWN_SPACE: string = '%20'

export const DASHBOARD_OAUTH_STATE_MAX: number = 1024

export const DASHBOARD_OAUTH_TOKEN_MAX: number = 8192

export const DASHBOARD_OAUTH_MS_PER_SECOND: number = 1000

export const DASHBOARD_OAUTH_CHALLENGE: RegExp = /^[A-Za-z0-9_-]{43,128}$/

export const DASHBOARD_OAUTH_VERIFIER: RegExp = /^[A-Za-z0-9._~-]{43,128}$/

export const DASHBOARD_OAUTH_HIDDEN: RegExp = /[\p{Cc}\p{Cf}]/gu

export const DASHBOARD_OAUTH_NAME_NOISE: RegExp = /[^\p{L}\p{N}]/gu

export const DASHBOARD_OAUTH_NAME_FORM: string = 'NFKD'

export const DASHBOARD_OAUTH_LOOK_ALIKES: Record<string, string> = {
  '0': 'o',
  '1': 'l',
  '3': 'e',
  '5': 's',
  а: 'a',
  α: 'a',
  ɑ: 'a',
  ᴀ: 'a',
  в: 'b',
  ь: 'b',
  β: 'b',
  ʙ: 'b',
  с: 'c',
  ϲ: 'c',
  ᴄ: 'c',
  ԁ: 'd',
  đ: 'd',
  ɖ: 'd',
  ɗ: 'd',
  ժ: 'd',
  ᴅ: 'd',
  е: 'e',
  є: 'e',
  ҽ: 'e',
  ε: 'e',
  ɛ: 'e',
  ᴇ: 'e',
  ғ: 'f',
  ɡ: 'g',
  ց: 'g',
  һ: 'h',
  н: 'h',
  հ: 'h',
  ʜ: 'h',
  і: 'i',
  ι: 'i',
  ı: 'i',
  ɪ: 'i',
  ј: 'j',
  ᴊ: 'j',
  к: 'k',
  κ: 'k',
  ᴋ: 'k',
  ӏ: 'l',
  ł: 'l',
  ʟ: 'l',
  м: 'm',
  μ: 'm',
  ᴍ: 'm',
  п: 'n',
  и: 'n',
  η: 'n',
  ո: 'n',
  ռ: 'n',
  ŋ: 'n',
  ɴ: 'n',
  о: 'o',
  ө: 'o',
  ο: 'o',
  σ: 'o',
  օ: 'o',
  ø: 'o',
  ɵ: 'o',
  ᴏ: 'o',
  р: 'p',
  ρ: 'p',
  ᴘ: 'p',
  ԛ: 'q',
  г: 'r',
  ʀ: 'r',
  ѕ: 's',
  ʂ: 's',
  ꜱ: 's',
  т: 't',
  τ: 't',
  ᴛ: 't',
  υ: 'u',
  ս: 'u',
  ᴜ: 'u',
  ѵ: 'v',
  ν: 'v',
  ᴠ: 'v',
  ԝ: 'w',
  ω: 'w',
  ш: 'w',
  ᴡ: 'w',
  х: 'x',
  χ: 'x',
  у: 'y',
  γ: 'y',
  ʏ: 'y',
  ᴢ: 'z',
  ζ: 'z',
}

export const DASHBOARD_OAUTH_SPACES: RegExp = /\s+/g

export const DASHBOARD_OAUTH_PLUS: RegExp = /\+/g

export const DASHBOARD_OAUTH_SLASH: RegExp = /\//g

export const DASHBOARD_OAUTH_PADDING: RegExp = /=+$/

export const DASHBOARD_OAUTH_DASH: RegExp = /-/g

export const DASHBOARD_OAUTH_UNDERSCORE: RegExp = /_/g

export const DASHBOARD_OAUTH_UNNAMED: string = 'An unnamed app'

export const DASHBOARD_OAUTH_CHALLENGE_PARAM: string = 'resource_metadata'

export const DASHBOARD_OAUTH_CACHE_HEADER: string = 'Cache-Control'

export const DASHBOARD_OAUTH_NO_STORE: string = 'no-store'

export const DASHBOARD_OAUTH_CORS_ORIGIN: string = '*'

export const DASHBOARD_OAUTH_CORS_METHODS: string[] = ['GET', 'POST', 'OPTIONS']

export const DASHBOARD_OAUTH_CORS_HEADERS: string[] = ['Content-Type', 'Authorization', 'MCP-Protocol-Version']

export const DASHBOARD_OAUTH_RESOURCE_NAME_SUFFIX: string = ' API'

export const DASHBOARD_OAUTH_NOT_CONFIGURED: string =
  'Signing in from a browser needs AUTH_SECRET, which this server does not have.'

export const DASHBOARD_OAUTH_BAD_CLIENT: string =
  'This client is not registered here. Register it again.'

export const DASHBOARD_OAUTH_BAD_REDIRECT: string =
  'Give redirect_uri, one of the addresses this client registered.'

export const DASHBOARD_OAUTH_BAD_REDIRECTS: string =
  'Give redirect_uris: one to ten addresses on https, on this computer over http, or with a scheme of the app.'

export const DASHBOARD_OAUTH_BAD_RESPONSE_TYPE: string = 'Only response_type=code is supported.'

export const DASHBOARD_OAUTH_BAD_CHALLENGE: string =
  'Give code_challenge, with code_challenge_method=S256.'

export const DASHBOARD_OAUTH_BAD_SCOPE: string = 'The scope is full or sending.'

export const DASHBOARD_OAUTH_BAD_STATE: string = 'state is too long.'

export const DASHBOARD_OAUTH_BAD_GRANT_TYPE: string =
  'Only grant_type=authorization_code is supported.'

export const DASHBOARD_OAUTH_BAD_CODE: string =
  'This code is unknown, used or too old. Sign in again.'

export const DASHBOARD_OAUTH_BAD_VERIFIER: string =
  'code_verifier does not match the code_challenge of the sign-in.'

export const DASHBOARD_OAUTH_BAD_REQUEST: string =
  'This sign-in is not valid or has expired. Start again from the app.'

export const DASHBOARD_OAUTH_SIGNED_OUT: string = 'Sign in to the dashboard first.'

export const DASHBOARD_OAUTH_NOT_ALLOWED: string =
  'Your role in this workspace cannot create API keys.'

export const DASHBOARD_OAUTH_DENIED: string = 'The person declined.'

export const DASHBOARD_OAUTH_BAD_BODY: string = 'The body is not valid.'

export const DASHBOARD_OAUTH_BAD_NAME: string = `client_name cannot contain ${PRODUCT_NAME} unless every redirect_uri is on this computer.`

export const DASHBOARD_OAUTH_BAD_EXCHANGE: string =
  'Give client_id and redirect_uri, the same as when the sign-in started.'

export const DASHBOARD_OAUTH_CODE_NEEDED: string =
  'Enter a code from your authenticator app, or a backup code, to allow it.'

export const DASHBOARD_OAUTH_CODE_WRONG: string =
  'That code is not right. Check the app and try the next one.'

export const DASHBOARD_OAUTH_CODE_BUSY: string =
  'Too many wrong codes. Wait a few minutes, then try again.'

export const DASHBOARD_PROGRAM_HOUR_SECONDS: number = 3600

export const DASHBOARD_OAUTH_GRANTOR_GONE: string =
  'Whoever allowed this can no longer make API keys in that workspace. Sign in again.'

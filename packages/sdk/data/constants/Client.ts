import { APP_API_ORIGIN, APP_NAME } from '@repo/api/constants/app-config'
import { version } from '@/prebuild/package.json'
import { BUILD_BASE_URL } from '@/data/constants/Build'

export interface ClientDefaults {
    BASE_URL: string
    MAX_RETRIES: number
    TIMEOUT_MS: number
    UPLOAD_TIMEOUT_MS: number
    USER_AGENT: string
}

export const DEFAULTS: ClientDefaults = {
    BASE_URL: BUILD_BASE_URL,
    MAX_RETRIES: 2,
    TIMEOUT_MS: 30_000,
    UPLOAD_TIMEOUT_MS: 600_000,
    USER_AGENT: `nextmail-sdk/${version}`
}

export const BROWSER_REFUSAL: string = [
    `${APP_NAME} refused to start in a browser.`,
    '',
    '  This client carries a workspace API key or an OAuth access token that can send mail and read',
    '  the mailbox. Anything you ship to a browser is readable by anyone who opens devtools.',
    '',
    '  Call it from a server, a serverless function or a script instead.',
    '',
    '  If you are certain this environment is not a real browser, for example a test harness that',
    '  defines window and document, pass { dangerouslyAllowBrowser: true }.'
].join('\n')

export interface ClientEnvVars {
    API_KEY: string
    ACCESS_TOKEN: string
    BASE_URL: string
}

export const ENV_VARS: ClientEnvVars = {
    API_KEY: 'NEXTMAIL_API_KEY',
    ACCESS_TOKEN: 'NEXTMAIL_ACCESS_TOKEN',
    BASE_URL: 'NEXTMAIL_BASE_URL'
}

export interface ApiKeyPrefixes {
    LIVE: string
    TEST: string
}

export const API_KEY_PREFIXES: ApiKeyPrefixes = {
    LIVE: 'nm_live_',
    TEST: 'nm_test_'
}

export interface ApiKeyModes {
  LIVE: 'live'
  TEST: 'test'
}

export const API_KEY_MODES: ApiKeyModes = {
    LIVE: 'live',
    TEST: 'test'
}

export interface AccessTokenRules {
    RESERVED_PREFIX: string
    MAX_LENGTH: number
}

export const ACCESS_TOKEN_RULES: AccessTokenRules = {
    RESERVED_PREFIX: 'nm_',
    MAX_LENGTH: 512
}

export interface CredentialKinds {
    API_KEY: 'apiKey'
    OAUTH: 'oauth'
}

export const CREDENTIAL_KINDS: CredentialKinds = {
    API_KEY: 'apiKey',
    OAUTH: 'oauth'
}

export interface ClientMessages {
    API_KEY_REQUIRED: string
    CREDENTIAL_REQUIRED: string
    CREDENTIAL_CONFLICT: string
    API_KEY_SHAPE: string
    ACCESS_TOKEN_SHAPE: string
    ACCESS_TOKEN_PROVIDED: string
    BASE_URL_SHAPE: string
    NO_FETCH: string
    EMPTY_SEGMENT: string
    FILENAME_REQUIRED: string
    DOT_SEGMENT: string
    PATH_SHAPE: string
    OFF_ORIGIN: string
}

export const CLIENT_MESSAGES: ClientMessages = {
    API_KEY_REQUIRED: `An API key is required. Pass { apiKey } or set ${ENV_VARS.API_KEY}. Create one in ${APP_NAME} under Settings, API keys.`,
    CREDENTIAL_REQUIRED: `An API key or OAuth access token is required. Pass { apiKey } or { accessToken }, or set ${ENV_VARS.API_KEY} or ${ENV_VARS.ACCESS_TOKEN}. Create a key in ${APP_NAME} under Settings, API keys.`,
    CREDENTIAL_CONFLICT: 'Pass { apiKey } or { accessToken }, not both. Every request carries one credential, so the client cannot tell which of the two you meant.',
    API_KEY_SHAPE: `is not an API key for ${APP_NAME}. The API accepts only keys beginning "nm_live_" or "nm_test_", so a session cookie, a session token or a key for another service is refused. Pass an OAuth access token as { accessToken } instead.`,
    ACCESS_TOKEN_SHAPE: `is not an OAuth access token. Pass the access token ${APP_NAME} issued when the app was connected: a string of 1 to ${ACCESS_TOKEN_RULES.MAX_LENGTH} characters that does not begin "${ACCESS_TOKEN_RULES.RESERVED_PREFIX}". An API key goes in { apiKey } instead.`,
    ACCESS_TOKEN_PROVIDED: 'The value the { accessToken } function resolved to',
    BASE_URL_SHAPE: `is not a usable base URL. Pass an https origin such as "${APP_API_ORIGIN}". Plain http is for a server on this machine only, at localhost, a 127.x.x.x address or ::1, because the client never sends a credential over plain http to any other host.`,
    NO_FETCH: 'No global fetch is available. Pass one as { fetch }, or run on Node 20+, Bun, Deno, Cloudflare Workers or a browser.',
    EMPTY_SEGMENT: 'An id must not be empty.',
    FILENAME_REQUIRED: 'A file name is required. Pass it as { filename }, the name the file is stored and downloaded under.',
    DOT_SEGMENT: 'is not a usable id: a path segment made only of dots is removed by URL parsers, so the request would reach a different endpoint.',
    PATH_SHAPE: 'is not a usable request path. Pass a path on the API that begins with a single "/", such as "/threads". Anything else could send the request, and the credential it carries, to another host.',
    OFF_ORIGIN: 'leaves the API origin, so the request was not sent. Pass a path on the API that begins with a single "/", such as "/threads".'
}

export const DOT_ONLY_SEGMENT: RegExp = /^\.+$/
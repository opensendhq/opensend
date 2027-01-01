import { SERVER_PATHS } from '#server/constants/server-paths'
import { AMAZON_SES_NAME, AMAZON_SES_REGION_DEFAULT } from '@repo/api/constants/amazon-ses-names'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { APP_SLUG } from '@repo/api/constants/app-config'
import {
  DASHBOARD_FRAMES_HEADER,
  DASHBOARD_NO_SNIFF,
  DASHBOARD_NO_SNIFF_HEADER,
  DASHBOARD_TRANSPORT_SECURITY,
  DASHBOARD_TRANSPORT_SECURITY_HEADER,
} from '@repo/api/constants/dashboard-headers'
import { DASHBOARD_SIGN_UPS } from '@repo/api/constants/dashboard-sets'
import { PRODUCT_SERVER_COMMAND, PRODUCT_SLUG } from '@repo/api/constants/product-config'
import { PRODUCT_SERVER_VERSION } from '@repo/api/constants/server-package'
import type { DashboardEnv } from '@repo/api/types/interfaces/dashboard'
import type {
  ServerCommands,
  ServerEncodings,
  ServerEngineEnvNames,
  ServerEnvNames,
  ServerLogLevels,
  ServerProblems,
  ServerRange,
  ServerSendings,
  ServerSwitches,
} from '#server/types/interfaces/server'
import type { ServerHostFacts, ServerIpFamily, ServerSwitch } from '#server/types/types/server'

export const SERVER_ENV: ServerEnvNames = {
  URL: 'SERVER_URL',
  HOST: 'SERVER_HOST',
  PORT: 'SERVER_PORT',
  DATA_DIR: 'SERVER_DATA_DIR',
  SITE_DIR: 'SERVER_SITE_DIR',
  ENGINE: 'SERVER_ENGINE',
  SIGN_UPS: 'SERVER_SIGN_UPS',
  PLAN_LIMITS: 'SERVER_PLAN_LIMITS',
  SETUP_CODE: 'SERVER_SETUP_CODE',
  TRUSTED_PROXIES: 'SERVER_TRUSTED_PROXIES',
  PRIVATE_HOSTS: 'SERVER_PRIVATE_HOSTS',
  AUTH_SECRET: 'AUTH_SECRET',
}

export const SERVER_SWITCHES: ServerSwitches = {
  ON: 'on',
  OFF: 'off',
}

export const SERVER_SENDINGS: ServerSendings = {
  ENGINE: 'engine',
  PLATFORM: 'platform',
  OPENEMAIL: 'openemail',
  CLOUDFLARE: 'cloudflare',
  SES: 'ses',
  NONE: 'none',
}

export const SERVER_LOG_LEVELS: ServerLogLevels = {
  INFO: 'info',
  WARN: 'warn',
  ERROR: 'error',
}

export const SERVER_HOST_IDLE: ServerHostFacts = { engine: false, running: null }

export const SERVER_DEFAULT_HOST: string = '127.0.0.1'

export const SERVER_DEFAULT_PORT: number = 3000

export const SERVER_DEFAULT_DATA_DIR: string = 'data'

export const SERVER_DEFAULT_ENGINE: ServerSwitch = SERVER_SWITCHES.ON

export const SERVER_DEFAULT_PRIVATE_HOSTS: ServerSwitch = SERVER_SWITCHES.OFF

export const SERVER_DEFAULT_SIGN_UPS: string = DASHBOARD_SIGN_UPS.CLOSED

export const SERVER_VERSION: string = PRODUCT_SERVER_VERSION

export const SERVER_COMMANDS: ServerCommands = {
  START: 'start',
  OWNER: 'owner',
  PASSWORD: 'password',
  TWO_FACTOR: 'two-factor',
  SETUP: 'setup',
  RELAY: 'relay',
  READ_DOCUMENT: 'read-document',
  HELP: 'help',
  VERSION: 'version',
}

export const SERVER_COMMAND_ALIASES: Record<string, string> = {
  '--help': 'help',
  '-h': 'help',
  '--version': 'version',
  '-v': 'version',
}

export const SERVER_PASSWORD_STDIN_FLAG: string = '--password-stdin'

export const SERVER_PASSWORD_PROMPT: string = 'Password: '

export const SERVER_PASSWORD_AGAIN_PROMPT: string = 'Password again: '

export const SERVER_PASSWORDS_DIFFER: string = 'The two passwords are not the same.'

export const SERVER_OWNER_NEEDS_EMAIL: string = 'Give the email address of the account.'

export const SERVER_OWNER_MADE: string =
  'The account is made and owns this server. Sign in with that address and password.'

export const SERVER_OWNER_HANDED: string =
  'That account owns this server now. Its password is unchanged: the password command changes it.'

export const SERVER_OWNER_NONE: string = 'Nobody owns this server yet.'

export const SERVER_OWNER_BY_COMMAND: string = `Or make that account here with: ${PRODUCT_SERVER_COMMAND} owner <email>`

export const serverSetupAt = (url: string, code: string): string =>
  `Set it up in a browser at ${url} (the setup code is ${code})`

export const serverOwnerIs = (email: string): string => `${email} owns this server.`

export const serverOwnerBefore = (email: string): string =>
  `${email} owned the server until now and keeps its account.`

export const SERVER_OVERRULED: string =
  'The owner changed this in the dashboard, under Settings, Server. The value in the settings file only applies to a new server.'

export const SERVER_KEY_UNREAD: string = `The key saved in the dashboard was sealed with another ${SERVER_ENV.AUTH_SECRET}, so this server cannot read it. Start it with the secret it had before, or save the key again under Settings, Server.`

export const SERVER_PASSWORD_SET: string =
  'The password is set, and every session of that account is signed out.'

export const SERVER_TWO_FACTOR_OFF: string =
  'Two-factor authentication is off for that account, and every session of it is signed out. It can set it up again on its profile page.'

export const SERVER_TWO_FACTOR_WAS_OFF: string =
  'That account has no two-factor authentication. Nothing was changed.'

export const SERVER_UNKNOWN_COMMAND: string = 'That is not a command.'

export const SERVER_USAGE: string[] = [
  'start             start the server and run until it is stopped (the default)',
  'owner             say who owns the server, or how to set it up while nobody does',
  'owner <email>     make the account that owns the server, or hand the server to an account',
  'password <email>  give an account a new password',
  'two-factor <email>  turn two-factor authentication off for an account that lost its app and its backup codes',
  'setup --url <address>  write the settings, the service and the proxy entry of a Linux server',
  'relay             run the SMTP relay alone, in front of the API at SERVER_SMTP_API_URL',
  'version           show the version',
  'help              show this text',
  '',
  'Two settings are required, as environment variables:',
  '  SERVER_URL    the address people open, such as https://mail.example.com',
  '  AUTH_SECRET   at least 32 characters, made once and never changed',
  '',
  'A password is asked for twice, or read from standard input with --password-stdin.',
]

export const SERVER_KEY_ENTER: string[] = ['\r', '\n']

export const SERVER_KEY_INTERRUPT: string = '\u0003'

export const SERVER_KEY_ERASE: string[] = ['\u007f', '\b']

export const SERVER_LINE_BREAK: RegExp = /\r?\n/

export const SERVER_MIN_PORT: number = 0

export const SERVER_MAX_PORT: number = 65_535

export const SERVER_DIGITS: RegExp = /^\d+$/

export const SERVER_HTTP_PROTOCOLS: string[] = ['http:', 'https:']

export const SERVER_SHOWN_CODES_ENV: keyof DashboardEnv = 'AUTH_DEV_CODES'

export const SERVER_PASSED_ENV: (keyof DashboardEnv)[] = [
  'AUTH_SECRET',
  SERVER_SHOWN_CODES_ENV,
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GITHUB_CLIENT_ID',
  'GITHUB_CLIENT_SECRET',
  'OPEN_ROUTER_API_KEY',
  'OPEN_ROUTER_API_URL',
  'AI_CHAT_MODEL',
  'STRIPE_SECRET_KEY',
  'STRIPE_WEBHOOK_SECRET',
  'STRIPE_TAX',
  'NEXTMAIL_API_KEY',
  'NEXTMAIL_API_URL',
  'PLATFORM_TENANCY',
  'OPENEMAIL_API_KEY',
  'OPENEMAIL_API_URL',
  'CLOUDFLARE_EMAIL_TOKEN',
  'CLOUDFLARE_EMAIL_API_URL',
  'AWS_SES_REGION',
  'AWS_SES_ACCESS_KEY_ID',
  'AWS_SES_SECRET_ACCESS_KEY',
  'AWS_SES_API_URL',
  'MAIL_FROM',
  'SUPPORT_EMAIL',
  'FORWARDING_DOMAIN',
  'TURNSTILE_SITE_KEY',
  'TURNSTILE_SECRET_KEY',
]

export const SERVER_PLATFORM_KEY_ENV: keyof DashboardEnv = 'NEXTMAIL_API_KEY'

export const SERVER_OPEN_EMAIL_KEY_ENV: keyof DashboardEnv = 'OPENEMAIL_API_KEY'

export const SERVER_CLOUDFLARE_TOKEN_ENV: keyof DashboardEnv = 'CLOUDFLARE_EMAIL_TOKEN'

export const SERVER_AMAZON_SES_REGION_ENV: keyof DashboardEnv = 'AWS_SES_REGION'

export const SERVER_AMAZON_SES_KEY_ENV: keyof DashboardEnv = 'AWS_SES_ACCESS_KEY_ID'

export const SERVER_AMAZON_SES_ENV: (keyof DashboardEnv)[] = [
  SERVER_AMAZON_SES_REGION_ENV,
  SERVER_AMAZON_SES_KEY_ENV,
  'AWS_SES_SECRET_ACCESS_KEY',
]

export const SERVER_OTHERS_OFF: DashboardEnv = {
  OPENEMAIL_API_KEY: '',
  CLOUDFLARE_EMAIL_TOKEN: '',
  AWS_SES_REGION: '',
  AWS_SES_ACCESS_KEY_ID: '',
  AWS_SES_SECRET_ACCESS_KEY: '',
}

export const SERVER_DISCONNECTED: DashboardEnv = {
  ...SERVER_OTHERS_OFF,
  NEXTMAIL_API_URL: '',
  NEXTMAIL_API_KEY: '',
}

export const SERVER_QUEUE_RETRY_MS: number = 15_000

export const SERVER_ENGINE_ENV_PREFIX: string = 'ENGINE_'

export const SERVER_ENGINE_PACKAGE: string = `@${APP_SLUG}/engine`

export const SERVER_ENGINE_VERSION: string = '0.2.0'

export const SERVER_ENGINE_IMAGE_PACKAGE: string = `${SERVER_ENGINE_PACKAGE}@${SERVER_ENGINE_VERSION}`

export const SERVER_ENGINE_ENV: ServerEngineEnvNames = {
  HOSTNAME: 'ENGINE_HOSTNAME',
  SECRET: 'ENGINE_SECRET',
  DATA_DIR: 'ENGINE_DATA_DIR',
  API_URL: 'ENGINE_API_URL',
  HTTP_HOST: 'ENGINE_HTTP_HOST',
  HTTP_PORT: 'ENGINE_HTTP_PORT',
}

export const SERVER_ENGINE_PORT: string = '0'

export const serverEngineStartFailed = (reason: string): string =>
  `${reason} To start without the engine and send through a key you choose under Settings, Server, set ${SERVER_ENV.ENGINE}=off.`

export const SERVER_ENGINE_SECRET_BYTES: number = 32

export const SERVER_DATABASE_FILE: string = `${PRODUCT_SLUG}.db`

export const SERVER_FILES_DIR: string = 'files'

export const SERVER_ENGINE_DIR: string = 'engine'

export const SERVER_ENGINE_SECRET_FILE: string = 'secret'

export const SERVER_NOTE_SUFFIX: string = '.json'

export const SERVER_PART_SUFFIX: string = '.part'

export const SERVER_PRIVATE_DIR_MODE: number = 0o700

export const SERVER_PRIVATE_FILE_MODE: number = 0o600

export const SERVER_PRAGMAS: string[] = [
  'PRAGMA busy_timeout = 5000',
  'PRAGMA journal_mode = WAL',
  'PRAGMA synchronous = NORMAL',
  'PRAGMA foreign_keys = ON',
  'PRAGMA cache_size = -65536',
]

export const SERVER_SCHEDULE_MS: number = 60_000

export const SERVER_IDLE_SECONDS: number = 255

export const SERVER_PATIENT_PATHS: string[] = [API_PATHS.DASHBOARD_HOOK_CLOUDFLARE_MAIL]

export const SERVER_STOP_GRACE_MS: number = 8_000

export const SERVER_SITE_INDEX: string = 'index.html'

export const SERVER_SITE_FALLBACK: string = '__spa-fallback.html'

export const SERVER_API_DISCOVERY: string[] = [
  API_PATHS.OAUTH_SERVER_METADATA,
  API_PATHS.OAUTH_RESOURCE_METADATA,
  API_PATHS.OAUTH_RESOURCE_METADATA_MCP,
  API_PATHS.OAUTH_RESOURCE_METADATA_MCP_CHATGPT,
]

export const SERVER_SITE_METHODS: string[] = ['GET', 'HEAD']

export const SERVER_ENCODINGS: ServerEncodings = {
  BROTLI: 'br',
  GZIP: 'gzip',
}

export const SERVER_ENCODINGS_HEADER: string = 'accept-encoding'

export const SERVER_ENCODING_HEADER: string = 'content-encoding'

export const SERVER_TYPE_HEADER: string = 'content-type'

export const SERVER_LENGTH_HEADER: string = 'content-length'

export const SERVER_FILE_HEADER: string = 'content-disposition'

export const SERVER_VARIES_HEADER: string = 'vary'

export const SERVER_VARIES: string = 'Accept-Encoding'

export const SERVER_TAG_HEADER: string = 'etag'

export const SERVER_HELD_TAGS_HEADER: string = 'if-none-match'

export const SERVER_WEAK_TAG: RegExp = /^W\//

export const SERVER_REFUSED_ENCODING: RegExp = /;\s*q=0(?:\.0{0,3})?$/

export const SERVER_PACKED_SUFFIX: string = '.br'

export const SERVER_PACKED_FILE: RegExp = /\.(?:css|html|js|json|svg|txt|webmanifest|xml)$/

export const SERVER_PACKED_ANSWER: RegExp = /^application\/json\b/i

export const SERVER_PACKED_MIN_BYTES: number = 1024

export const SERVER_CACHE_ASSETS: string = 'public, max-age=31536000, immutable'

export const SERVER_CACHE_PAGE: string = 'no-cache'

export const SERVER_CACHE_SHARED: string = 'public, max-age=86400, stale-while-revalidate=604800'

export const SERVER_SHARED_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Cache-Control': SERVER_CACHE_SHARED,
}

export const SERVER_SITE_HEADERS: Record<string, string> = {
  [DASHBOARD_NO_SNIFF_HEADER]: DASHBOARD_NO_SNIFF,
  [DASHBOARD_FRAMES_HEADER]: "frame-ancestors 'self'",
  'Referrer-Policy': 'strict-origin-when-cross-origin',
}

export const SERVER_SITE_SECURE_HEADERS: Record<string, string> = {
  ...SERVER_SITE_HEADERS,
  [DASHBOARD_TRANSPORT_SECURITY_HEADER]: DASHBOARD_TRANSPORT_SECURITY,
}

export const SERVER_SHARED_FOLDERS: string[] = [SERVER_PATHS.BRAND, SERVER_PATHS.FONTS]

export const SERVER_SITE_MISSING: string =
  'The web app is not built here. The API answers under its own address.'

export const SERVER_CLIENT_ADDRESS_HEADER: string = 'cf-connecting-ip'

export const SERVER_FORWARDED_HEADER: string = 'x-forwarded-for'

export const SERVER_FORWARDED_SEPARATOR: string = ','

export const SERVER_FORWARDED_WITH_PORT: RegExp =
  /^(?:\[([^\]]+)\](?::\d{1,5})?|([\d.]+):\d{1,5})$/

export const SERVER_HOST_HEADER: string = 'host'

export const SERVER_UNREACHED_CODES: string[] = [
  'ECONNREFUSED',
  'EHOSTUNREACH',
  'ENETUNREACH',
  'EADDRNOTAVAIL',
  'ConnectionRefused',
  'FailedToOpenSocket',
]

export const SERVER_LOOPBACK_ADDRESSES: string[] = ['127.0.0.1', '::1', '::ffff:127.0.0.1']

export const SERVER_LOOPBACK_HOSTS: string[] = [...SERVER_LOOPBACK_ADDRESSES, 'localhost']

export const SERVER_IPV4_MAPPED: string = '::ffff:'

export const SERVER_CIDR_SEPARATOR: string = '/'

export const SERVER_LIST_SEPARATOR: string = ','

export const SERVER_PREFIX_DIGITS: RegExp = /^\d{1,3}$/

export const SERVER_PREFIX_MAX: Record<number, number> = { 4: 32, 6: 128 }

export const SERVER_IP_FAMILIES: Record<number, ServerIpFamily> = { 4: 'ipv4', 6: 'ipv6' }

export const SERVER_OPEN_RANGES: ServerRange[] = [
  { address: '0.0.0.0', bits: 0 },
  { address: '2000::', bits: 3 },
  { address: '64:ff9b::', bits: 96 },
]

export const SERVER_CLOSED_RANGES: ServerRange[] = [
  { address: '0.0.0.0', bits: 8 },
  { address: '10.0.0.0', bits: 8 },
  { address: '100.64.0.0', bits: 10 },
  { address: '127.0.0.0', bits: 8 },
  { address: '169.254.0.0', bits: 16 },
  { address: '172.16.0.0', bits: 12 },
  { address: '192.0.0.0', bits: 24 },
  { address: '192.0.2.0', bits: 24 },
  { address: '192.168.0.0', bits: 16 },
  { address: '198.18.0.0', bits: 15 },
  { address: '198.51.100.0', bits: 24 },
  { address: '203.0.113.0', bits: 24 },
  { address: '224.0.0.0', bits: 3 },
  { address: '2001::', bits: 23 },
  { address: '2001:db8::', bits: 32 },
  { address: '2002::', bits: 16 },
  { address: '3fff::', bits: 20 },
]

export const SERVER_TRANSLATED_PREFIX: string = '64:ff9b::'

export const SERVER_TRANSLATED_BITS: number = 96

export const SERVER_UNKNOWN_ADDRESS: string = '0.0.0.0'

export const SERVER_WILDCARD_HOSTS: string[] = ['0.0.0.0', '::']

export const SERVER_EXIT_OK: number = 0

export const SERVER_EXIT_SETTINGS: number = 1

export const SERVER_EXIT_START: number = 2

export const SERVER_EXIT_FORCED: number = 3

export const SERVER_PROBLEMS: ServerProblems = {
  missing: (variable) => `${variable} is required and has no value.`,
  notUrl: (variable, value) =>
    `${variable} is "${value}", and it must be the address people open, such as https://mail.example.com, with nothing after the host.`,
  shortSecret: (variable, min) =>
    `${variable} must be at least ${min} characters. It signs every session.`,
  notWhole: (missing, together) =>
    `${missing.join(' and ')} ${missing.length === 1 ? 'has' : 'have'} no value. ${together.join(', ')} are given together, or not at all.`,
  notRegion: (variable, value) =>
    `${variable} is "${value}", which is not an AWS Region this server offers for ${AMAZON_SES_NAME}. Name another one, such as ${AMAZON_SES_REGION_DEFAULT}.`,
  notNumber: (variable, value, min, max) =>
    `${variable} is "${value}", and it must be a whole number from ${min} to ${max}.`,
  notChoice: (variable, value, members) =>
    `${variable} is "${value}", and it must be one of: ${members.join(', ')}.`,
  notLimits: (variable, unread, known) =>
    `${variable} cannot be read at: ${unread.join(', ')}. Write it as name=number, with names from: ${known.join(', ')}.`,
  notProxies: (variable, unread) =>
    `${variable} cannot be read at: ${unread.join(', ')}. Write addresses or ranges such as 172.16.0.0/12, separated by commas.`,
  shownCodes: (variable, host) =>
    `${variable} shows the code of a sign-in to whoever asks for it, so it needs ${host}=${SERVER_DEFAULT_HOST}, which nobody else can reach.`,
  notCode: (variable, min) =>
    `${variable} must be at least ${min} letters or digits, with nothing but dashes, dots and underscores between them. Whoever has it makes the account that owns the server.`,
}

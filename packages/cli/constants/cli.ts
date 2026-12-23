import type {
  CliCommands,
  CliErrorCodes,
  CliExits,
  CliFlags,
  CliKeySources,
  CliMcpActions,
  CliMcpClients,
  CliPageFields,
  CliProfileActions,
  CliShells,
} from '#cli/types/interfaces/cli'
import type { CliFlagSpec, CliWideRange } from '#cli/types/interfaces/cli'
import type {
  CliCommand,
  CliErrorCode,
  CliExit,
  CliFlag,
  CliPageField,
} from '#cli/types/types/cli'
import { PRODUCT_PACKAGE_PREFIX, PRODUCT_SLUG } from '@repo/api/constants/product-config'
import { OPENSEND_FIELD_KINDS } from '@open-send/sdk/constants/methods'
import type { OpenSendFieldKind } from '@open-send/sdk/types/types/methods'

export const CLI_BIN: string = PRODUCT_SLUG

export const CLI_VERSION: string = '1.5.0'

export const CLI_AGENT: string = `${PRODUCT_SLUG}-cli/${CLI_VERSION}`

export const CLI_COMMANDS: CliCommands = {
  LOGIN: 'login',
  LOGOUT: 'logout',
  WHOAMI: 'whoami',
  PROFILE: 'profile',
  COMMANDS: 'commands',
  HELP: 'help',
  API: 'api',
  MCP: 'mcp',
  COMPLETION: 'completion',
  ASK: 'ask',
}

export const CLI_ASK_METHOD: string = 'ask.send'

export const CLI_API_COMMAND: string = `${CLI_BIN} ${CLI_COMMANDS.API}`

export const CLI_FLAGS: CliFlags = {
  HELP: 'help',
  JSON: 'json',
  PROFILE: 'profile',
  INPUT: 'input',
  YES: 'yes',
  DRY_RUN: 'dryRun',
  ALL: 'all',
  MAX: 'max',
  NO_INPUT: 'noInput',
  VERSION: 'version',
  WITH_TOKEN: 'withToken',
  NO_BROWSER: 'noBrowser',
  API_URL: 'apiUrl',
}

export const CLI_EXITS: CliExits = {
  OK: 0,
  FAILED: 1,
  USAGE: 2,
  AUTH: 3,
  NOT_FOUND: 4,
  LIMITED: 5,
  UNREACHABLE: 6,
  UNCONFIRMED: 7,
  INTERRUPTED: 130,
}

export const CLI_ERROR_CODES: CliErrorCodes = {
  USAGE: 'usage',
  SIGNED_OUT: 'signed_out',
  UNCONFIRMED: 'unconfirmed',
  UNEXPECTED: 'unexpected',
  FAILED: 'failed',
  NOT_FOUND: 'not_found',
  LIMITED: 'rate_limited',
  UNREACHABLE: 'unreachable',
}

export const CLI_EXIT_CODES: Record<number, CliErrorCode> = {
  [CLI_EXITS.FAILED]: CLI_ERROR_CODES.FAILED,
  [CLI_EXITS.USAGE]: CLI_ERROR_CODES.USAGE,
  [CLI_EXITS.AUTH]: CLI_ERROR_CODES.SIGNED_OUT,
  [CLI_EXITS.NOT_FOUND]: CLI_ERROR_CODES.NOT_FOUND,
  [CLI_EXITS.LIMITED]: CLI_ERROR_CODES.LIMITED,
  [CLI_EXITS.UNREACHABLE]: CLI_ERROR_CODES.UNREACHABLE,
  [CLI_EXITS.UNCONFIRMED]: CLI_ERROR_CODES.UNCONFIRMED,
}

export const CLI_STATUS_EXITS: Record<number, CliExit> = {
  401: CLI_EXITS.AUTH,
  403: CLI_EXITS.AUTH,
  404: CLI_EXITS.NOT_FOUND,
  429: CLI_EXITS.LIMITED,
}

export const CLI_SERVER_FAULT_FROM: number = 500

export const CLI_KEY_SOURCES: CliKeySources = {
  PROFILE: 'profile',
  ENV: 'env',
}

export const CLI_PROFILE_ACTIONS: CliProfileActions = {
  LIST: 'list',
  USE: 'use',
}

export const CLI_MCP_ACTIONS: CliMcpActions = {
  SERVE: 'serve',
  TOOLS: 'tools',
  CONFIG: 'config',
}

export const CLI_SHELLS: CliShells = {
  BASH: 'bash',
  ZSH: 'zsh',
  FISH: 'fish',
}

export const CLI_MCP_CLIENT_IDS: CliMcpClients = {
  CLAUDE_CODE: 'claude-code',
  CLAUDE_DESKTOP: 'claude-desktop',
  CURSOR: 'cursor',
  GROK_BUILD: 'grok-build',
  VSCODE: 'vscode',
  CODEX: 'codex',
  GEMINI: 'gemini',
}

export const CLI_PAGE_FIELDS: CliPageFields = {
  AFTER: 'after',
  BEFORE: 'before',
  CURSOR: 'cursor',
  OFFSET: 'offset',
  LIMIT: 'limit',
}

export const CLI_PAGE_ORDER: CliPageField[] = [
  CLI_PAGE_FIELDS.AFTER,
  CLI_PAGE_FIELDS.CURSOR,
  CLI_PAGE_FIELDS.OFFSET,
]

export const CLI_PAGE_LIMIT: number = 100

export const CLI_GLOBAL_SWITCHES: CliFlag[] = [
  CLI_FLAGS.HELP,
  CLI_FLAGS.JSON,
  CLI_FLAGS.YES,
  CLI_FLAGS.DRY_RUN,
  CLI_FLAGS.ALL,
  CLI_FLAGS.NO_INPUT,
]

export const CLI_GLOBAL_VALUES: CliFlag[] = [CLI_FLAGS.PROFILE, CLI_FLAGS.INPUT, CLI_FLAGS.MAX]

export const CLI_PAGE_CURSORS: ReadonlySet<string> = new Set<string>([
  CLI_PAGE_FIELDS.AFTER,
  CLI_PAGE_FIELDS.BEFORE,
  CLI_PAGE_FIELDS.CURSOR,
  CLI_PAGE_FIELDS.OFFSET,
])

export const CLI_TOP_SPEC: CliFlagSpec = {
  switches: [CLI_FLAGS.HELP, CLI_FLAGS.JSON, CLI_FLAGS.VERSION],
  values: [],
}

export const CLI_BUILT_IN_SPECS: Record<CliCommand, CliFlagSpec> = {
  [CLI_COMMANDS.LOGIN]: {
    switches: [
      CLI_FLAGS.HELP,
      CLI_FLAGS.JSON,
      CLI_FLAGS.NO_INPUT,
      CLI_FLAGS.WITH_TOKEN,
      CLI_FLAGS.NO_BROWSER,
    ],
    values: [CLI_FLAGS.PROFILE, CLI_FLAGS.API_URL],
  },
  [CLI_COMMANDS.LOGOUT]: {
    switches: [CLI_FLAGS.HELP, CLI_FLAGS.JSON, CLI_FLAGS.ALL],
    values: [CLI_FLAGS.PROFILE],
  },
  [CLI_COMMANDS.WHOAMI]: { switches: [CLI_FLAGS.HELP, CLI_FLAGS.JSON], values: [CLI_FLAGS.PROFILE] },
  [CLI_COMMANDS.PROFILE]: { switches: [CLI_FLAGS.HELP, CLI_FLAGS.JSON], values: [] },
  [CLI_COMMANDS.COMMANDS]: { switches: [CLI_FLAGS.HELP, CLI_FLAGS.JSON], values: [] },
  [CLI_COMMANDS.HELP]: { switches: [CLI_FLAGS.JSON], values: [] },
  [CLI_COMMANDS.API]: {
    switches: [CLI_FLAGS.HELP, CLI_FLAGS.JSON, CLI_FLAGS.DRY_RUN, CLI_FLAGS.YES, CLI_FLAGS.NO_INPUT],
    values: [CLI_FLAGS.PROFILE, CLI_FLAGS.INPUT],
  },
  [CLI_COMMANDS.MCP]: { switches: [CLI_FLAGS.HELP, CLI_FLAGS.JSON], values: [CLI_FLAGS.PROFILE] },
  [CLI_COMMANDS.COMPLETION]: { switches: [CLI_FLAGS.HELP], values: [] },
  [CLI_COMMANDS.ASK]: {
    switches: [CLI_FLAGS.HELP, CLI_FLAGS.JSON, CLI_FLAGS.YES, CLI_FLAGS.NO_INPUT],
    values: [CLI_FLAGS.PROFILE],
  },
}

export const CLI_SHORT_FLAGS: Record<string, CliFlag> = {
  h: CLI_FLAGS.HELP,
  y: CLI_FLAGS.YES,
}

export const CLI_JSON_FLAG: string = '--json'

export const CLI_JSON_OFF: string = '--json=false'

export const CLI_PROFILE_FLAG: string = '--profile'

export const CLI_YES_FLAG: string = '--yes'

export const CLI_FLAG_MARK: string = '--'

export const CLI_SHORT_MARK: string = '-'

export const CLI_FLAG_EQUALS: string = '='

export const CLI_STDIN_MARK: string = '-'

export const CLI_FILE_MARK: string = '@'

export const CLI_PATH_MARK: string = '/'

export const CLI_LIST_SEPARATOR: string = ','

export const CLI_TRUE: string = 'true'

export const CLI_FALSE: string = 'false'

export const CLI_UPPER: RegExp = /[A-Z]/g

export const CLI_DASHED: RegExp = /-([a-z0-9])/g

export const CLI_DASHES: RegExp = /-/g

export const CLI_ISO_TIME: RegExp = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/

export const CLI_SPACES: RegExp = /\s+/

export const CLI_DEFAULT_PROFILE: string = 'default'

export const CLI_CONFIG_HOME_ENV: string = 'XDG_CONFIG_HOME'

export const CLI_CONFIG_FOLDER: string = '.config'

export const CLI_CONFIG_NAME: string = 'config.json'

export const CLI_CONFIG_MODE: number = 0o600

export const CLI_FOLDER_MODE: number = 0o700

export const CLI_INDENT: number = 2

export const CLI_ACCOUNT_METHOD: string = 'account.get'

export const CLI_ID_FIELD: string = 'id'

export const CLI_OBJECT_FIELD: string = 'object'

export const CLI_METHOD_WORDS: number = 2

export const CLI_DELETED_FIELD: string = 'deleted'

export const CLI_YES_ANSWERS: string[] = ['y', 'yes']

export const CLI_HTTP_VERBS: string[] = ['GET', 'POST', 'PATCH', 'PUT', 'DELETE']

export const CLI_READ_VERB: string = 'GET'

export const CLI_POST_VERB: string = 'POST'

export const CLI_JSON_TYPE: string = 'application/json'

export const CLI_ACCEPTED_STATUS: number = 202

export const CLI_MCP_MISSING_STATUSES: number[] = [404, 405]

export const CLI_RPC_VERSION: string = '2.0'

export const CLI_RPC_PARSE_ERROR: number = -32700

export const CLI_RPC_SERVER_ERROR: number = -32000

export const CLI_SCALAR_TYPES: string[] = ['string', 'number', 'boolean']

export const CLI_HIDDEN_COLUMNS: string[] = ['object', 'html', 'text', 'description']

export const CLI_TABLE_MAX_COLUMNS: number = 6

export const CLI_TABLE_SAMPLE: number = 50

export const CLI_CELL_MAX: number = 40

export const CLI_TABLE_SPACER: string = '  '

export const CLI_DEFAULT_COLUMNS: number = 100

export const CLI_MIN_VALUE_WIDTH: number = 20

export const CLI_WRAP_MAX: number = 96

export const CLI_DOCS_COLUMNS: number = 80

export const CLI_USAGE_PAD: number = 24

export const CLI_FLAG_COLUMN: number = 28

export const CLI_ELLIPSIS: string = '…'

export const CLI_YES_WORD: string = 'yes'

export const CLI_NO_WORD: string = 'no'

export const CLI_TOOL_COLUMNS: string[] = ['tool', 'title', 'effect']

export const CLI_CLIENT_COLUMNS: string[] = ['client', 'name']

export const CLI_PROFILE_COLUMNS: string[] = ['profile', 'active', 'workspace', 'address']

export const CLI_KIND_HINTS: Record<OpenSendFieldKind, string> = {
  [OPENSEND_FIELD_KINDS.TEXT]: '<text>',
  [OPENSEND_FIELD_KINDS.NUMBER]: '<number>',
  [OPENSEND_FIELD_KINDS.FLAG]: '',
  [OPENSEND_FIELD_KINDS.LIST]: '<a,b>',
  [OPENSEND_FIELD_KINDS.JSON]: '<json>',
}

export const CLI_LOGIN_WAIT_MS: number = 300_000

export const CLI_LOOPBACK_HOST: string = '127.0.0.1'

export const CLI_LOOPBACK_ORIGIN: string = 'http://127.0.0.1'

export const CLI_PKCE_BYTES: number = 32

export const CLI_STATE_BYTES: number = 16

export const CLI_PKCE_METHOD: string = 'S256'

export const CLI_DIGEST: string = 'SHA-256'

export const CLI_OAUTH_GRANT: string = 'authorization_code'

export const CLI_OAUTH_RESPONSE: string = 'code'

export const CLI_OAUTH_SCOPE: string = 'full'

export const CLI_HTML_TYPE: string = 'text/html; charset=utf-8'

export const CLI_FORM_TYPE: string = 'application/x-www-form-urlencoded'

export const CLI_OK_STATUS: number = 200

export const CLI_MISSING_STATUS: number = 404

export const CLI_BASE64_PLUS: RegExp = /\+/g

export const CLI_BASE64_SLASH: RegExp = /\//g

export const CLI_BASE64_PADDING: RegExp = /=+$/

export const CLI_OPENERS: Record<string, string[]> = {
  darwin: ['open'],
}

export const CLI_WINDOWS: string = 'win32'

export const CLI_WINDOWS_FOLDER: string = 'C:\\Windows'

export const CLI_WINDOWS_OPENER: string[] = ['System32', 'rundll32.exe']

export const CLI_WINDOWS_OPENER_ARGUMENT: string = 'url.dll,FileProtocolHandler'

export const CLI_DEFAULT_OPENER: string[] = ['xdg-open']

export const CLI_ENTER_KEYS: string[] = ['\r', '\n']

export const CLI_LINE_END: string = '\n'

export const CLI_END_KEY: string = '\u0004'

export const CLI_ESCAPE_KEY: string = '\u001b'

export const CLI_ESCAPE_END: RegExp = /[A-Za-z~]/

export const CLI_PRINTABLE_FROM: number = 32

export const CLI_DELETE_CODE: number = 127

export const CLI_C1_TO: number = 160

export const CLI_UNSEEN: CliWideRange[] = [
  { from: 0x061c, to: 0x061c },
  { from: 0x200b, to: 0x200f },
  { from: 0x202a, to: 0x202e },
  { from: 0x2060, to: 0x2069 },
  { from: 0xfeff, to: 0xfeff },
  { from: 0xe0000, to: 0xe0fff },
]

export const CLI_ZERO_WIDTH: CliWideRange[] = [
  { from: 0x0300, to: 0x036f },
  { from: 0xfe00, to: 0xfe0f },
]

export const CLI_WIDE: CliWideRange[] = [
  { from: 0x1100, to: 0x115f },
  { from: 0x2e80, to: 0xa4cf },
  { from: 0xac00, to: 0xd7a3 },
  { from: 0xf900, to: 0xfaff },
  { from: 0xfe30, to: 0xfe4f },
  { from: 0xff00, to: 0xff60 },
  { from: 0xffe0, to: 0xffe6 },
  { from: 0x1f300, to: 0x1f64f },
  { from: 0x1f900, to: 0x1f9ff },
  { from: 0x20000, to: 0x3fffd },
]

export const CLI_WIDE_COLUMNS: number = 2

export const CLI_CONFIG_LOCK_SUFFIX: string = '.lock'

export const CLI_LOCK_WAIT_MS: number = 5_000

export const CLI_LOCK_RETRY_MS: number = 25

export const CLI_LOCK_STALE_MS: number = 30_000

export const CLI_EXISTS_CODE: string = 'EEXIST'

export const CLI_PIPE_CLOSED: string = 'EPIPE'

export const CLI_PROFILE_NAME: RegExp = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/

export const CLI_RETRY_STATUSES: number[] = [429, 502, 503, 504]

export const CLI_RETRY_TRIES: number = 3

export const CLI_RETRY_BASE_MS: number = 500

export const CLI_RETRY_MAX_MS: number = 10_000

export const CLI_RETRY_AFTER_HEADER: string = 'retry-after'

export const CLI_REDIRECT: RequestRedirect = 'manual'

export const CLI_REDIRECT_FROM: number = 300

export const CLI_REDIRECT_TO: number = 400

export const CLI_MS_PER_SECOND: number = 1000

export const CLI_DELETE_VERB: string = 'DELETE'

export const CLI_QUERY_MARK: string = '?'

export const CLI_QUOTE: string = '"'

export const CLI_ANGLE_OPEN: string = '<'

export const CLI_ANGLE_CLOSE: string = '>'

export const CLI_ERASE_KEYS: string[] = ['\u007f', '\b']

export const CLI_INTERRUPT_KEY: string = '\u0003'

export const CLI_PACKAGE: string = `${PRODUCT_PACKAGE_PREFIX}cli`

export const CLI_SIGN_IN_ABSENT_STATUSES: number[] = [404, 405]

export const CLI_SIGNED_OUT_STATUS: number = 401

export const CLI_NODE_MODULES: string = 'node_modules'

export const CLI_NPX: string = 'npx'

export const CLI_NPX_CACHE: string = '_npx'

export const CLI_NPX_YES: string = '-y'

export const CLI_BUNX_PREFIX: string = 'bunx-'

export const CLI_UNICODE_ESCAPE: string = '\\u'

export const CLI_HEX_RADIX: number = 16

export const CLI_UNICODE_ESCAPE_DIGITS: number = 4

export const CLI_UNICODE_ESCAPE_PAD: string = '0'

export const CLI_SHELL_SAFE: RegExp = /^[\w./:=@%+,-]+$/

export const CLI_SINGLE_QUOTE: string = "'"

export const CLI_SINGLE_QUOTE_ESCAPED: string = "'\\''"

export const CLI_RECORD_MAX_LINES: number = 8

export const CLI_WHOLE_WORD_MAX: number = 256

export const CLI_WORD_GAP: string = ' '

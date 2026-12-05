import type {
  OpenSendCommands,
  OpenSendFieldKinds,
} from '#opensend/types/interfaces/cli'
import type { OpenSendFieldKind } from '#opensend/types/types/cli'

export const OPENSEND_FIELD_KINDS: OpenSendFieldKinds = {
  TEXT: 'text',
  NUMBER: 'number',
  FLAG: 'flag',
  LIST: 'list',
  JSON: 'json',
}

export const OPENSEND_COMMANDS: OpenSendCommands = {
  LOGIN: 'login',
  LOGOUT: 'logout',
  WHOAMI: 'whoami',
  METHODS: 'methods',
  HELP: 'help',
}

export const OPENSEND_BIN: string = 'opensend'

export const OPENSEND_FLAG_MARK: string = '--'

export const OPENSEND_FLAG_EQUALS: string = '='

export const OPENSEND_HELP_FLAG: string = 'help'

export const OPENSEND_JSON_FLAG: string = 'json'

export const OPENSEND_KEY_FLAG: string = 'key'

export const OPENSEND_URL_FLAG: string = 'url'

export const OPENSEND_LIST_SEPARATOR: string = ','

export const OPENSEND_TRUE: string = 'true'

export const OPENSEND_FALSE: string = 'false'

export const OPENSEND_UPPER: RegExp = /[A-Z]/g

export const OPENSEND_DASHED: RegExp = /-([a-z0-9])/g

export const OPENSEND_CONFIG_HOME_ENV: string = 'XDG_CONFIG_HOME'

export const OPENSEND_CONFIG_FOLDER: string = '.config'

export const OPENSEND_CONFIG_NAME: string = 'config.json'

export const OPENSEND_CONFIG_MODE: number = 0o600

export const OPENSEND_FOLDER_MODE: number = 0o700

export const OPENSEND_INDENT: number = 2

export const OPENSEND_ACCOUNT_METHOD: string = 'account.get'

export const OPENSEND_KIND_HINTS: Record<OpenSendFieldKind, string> = {
  [OPENSEND_FIELD_KINDS.TEXT]: '<text>',
  [OPENSEND_FIELD_KINDS.NUMBER]: '<number>',
  [OPENSEND_FIELD_KINDS.FLAG]: '',
  [OPENSEND_FIELD_KINDS.LIST]: '<a,b>',
  [OPENSEND_FIELD_KINDS.JSON]: "'<json>'",
}

export const OPENSEND_USAGE: string[] = [
  'Usage: opensend <command>',
  '',
  '  opensend login [--key <key>] [--url <address>]   Save the key, and the address of a server of your own',
  '  opensend logout                                  Forget them',
  '  opensend whoami                                  Say who the key belongs to',
  '  opensend methods                                 List every command',
  '  opensend <group> <action> [id] [--flags]         Call the API, for example:',
  '',
  '  opensend emails send --from "Acme <hello@mail.example.com>" --to ada@example.com \\',
  '    --subject "Your receipt" --text "Thanks for your order."',
  '  opensend domains list',
  '  opensend emails get em_02c41d09b7e4',
  '',
  'Every command takes --help, and --json with the whole input as JSON.',
  'OPENSEND_API_KEY and OPENSEND_API_URL win over what login saved.',
]

export const OPENSEND_ASK_KEY: string = 'API key: '

export const OPENSEND_LOGIN_NEEDS: string = 'Give --key, or set OPENSEND_API_KEY.'

export const OPENSEND_LOGGED_OUT: string = 'Forgot the saved key and address.'

export const OPENSEND_NOT_SIGNED_IN: string =
  'Not signed in. Run opensend login, or set OPENSEND_API_KEY.'

export const OPENSEND_JSON_INVALID: string = 'That is not valid JSON.'

export const OPENSEND_JSON_OBJECT: string = '--json takes one JSON object.'

export const opensendSaved = (who: string, path: string): string =>
  `Signed in as ${who}. Saved to ${path}.`

export const opensendUnknownGroup = (group: string): string =>
  `There is no command ${group}. Run opensend methods to see them all.`

export const opensendUnknownAction = (group: string, action: string): string =>
  `${group} has no action ${action}. Run opensend ${group} --help.`

export const opensendUnknownFlag = (flag: string, command: string): string =>
  `${command} takes no --${flag}. Run it with --help to see what it takes.`

export const opensendFlagNeedsValue = (flag: string): string => `--${flag} needs a value.`

export const opensendFlagNotNumber = (flag: string): string => `--${flag} takes a number.`

export const opensendFlagNotJson = (flag: string): string => `--${flag} takes JSON.`

export const opensendFlagNotSwitch = (flag: string): string =>
  `--${flag} is a switch: leave the value out, or give true or false.`

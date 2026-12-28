import {
  CLI_BIN,
  CLI_COMMANDS,
  CLI_ERROR_CODES,
  CLI_EXITS,
  CLI_PACKAGE,
  CLI_SIGNED_OUT_STATUS,
  CLI_HTTP_VERBS,
  CLI_MCP_ACTIONS,
  CLI_MCP_CLIENT_IDS,
  CLI_SHELLS,
  CLI_USAGE_PAD,
} from '#cli/constants/cli'
import type {
  CliAskProposal,
  CliExitLine,
  CliFailure,
  CliFlagLine,
} from '#cli/types/interfaces/cli'
import type { CliPageCopy } from '#cli/types/interfaces/cli-page'
import type { CliCommand } from '#cli/types/types/cli'
import { APP_NAME } from '@repo/api/constants/app-config'
import { API_PATHS } from '@repo/api/constants/api-paths'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import { valuesOf } from '@repo/api/constants/sets'
import { OPENSEND_KEY_ENV, OPENSEND_URL_ENV } from '@open-send/sdk/constants/client'

export const CLI_NOT_SIGNED_IN: string = `Not signed in. Run ${CLI_BIN} login, or set ${OPENSEND_KEY_ENV}.`

export const CLI_NO_PROFILES: string = `No profile is saved yet. Run ${CLI_BIN} login to add one.`

export const CLI_LOGIN_NEEDS_KEY: string =
  'Run login --with-token in a terminal to paste a key, or pipe the key in.'

export const CLI_LOGIN_NEEDS_TERMINAL: string =
  'Signing in opens a browser, so run login in a terminal. In a script, pipe a key in with --with-token.'

export const CLI_LOGIN_WAITING: string = 'Waiting for you to allow it in the browser.'

export const CLI_LOGIN_TIMED_OUT: string =
  'No answer came from the browser within five minutes. Run login again.'

export const CLI_LOGIN_NO_CLIENT: string = 'The API did not register this command line. Try again.'

export const CLI_LOGIN_USAGE: string[] = [
  `Usage: ${CLI_BIN} login [--profile <name>] [--api-url <address>] [--no-browser] [--with-token]`,
  '',
  '  Opens the dashboard in your browser. Once you allow it there, a key is made for this',
  '  command line and saved as a profile.',
  '',
  '  --profile <name>     Save it under this name. Without it, the profile is default',
  '  --api-url <address>  The API of a server of your own',
  '  --no-browser         Print the address to open instead of opening it',
  '  --with-token         Paste a key, or pipe one in, instead of using the browser',
]

export const CLI_KEY_EMPTY: string = 'The key is empty.'

export const CLI_ASK_KEY: string = 'API key: '

export const CLI_SIGNED_OUT_ALL: string =
  'Removed every profile. The keys themselves keep working until you remove them in the dashboard.'

export const CLI_PROFILE_USE_NEEDS: string = `Name the profile: ${CLI_BIN} profile use <name>.`

export const CLI_INPUT_NOT_JSON: string = 'The input is not valid JSON.'

export const CLI_INPUT_NOT_OBJECT: string = '--input takes one JSON object.'

export const CLI_NO_STDIN: string = 'Nothing can be read from standard input here.'

export const CLI_NOT_CONFIRMED: string = 'Stopped. Nothing was changed.'

export const CLI_NOTHING: string = 'Nothing to show.'

export const CLI_ASK_USAGE: string = `Usage: ${CLI_BIN} ask "<question>" [--yes], for example ${CLI_BIN} ask "How many emails bounced this week?"`

export const CLI_ASK_EMPTY: string = `Give a question: ${CLI_BIN} ask "How many emails bounced this week?"`

export const CLI_ASK_UNAVAILABLE: string = 'This version of the command line has no assistant.'

export const CLI_ASK_NOT_RUN: string = 'Nothing was changed.'

export const CLI_ASK_DONE: string = 'Done.'

export const cliAskProposal = (proposal: CliAskProposal, details: string): string =>
  [
    `The assistant proposes: ${proposal.title} (${proposal.call}, ${proposal.effect}).`,
    proposal.description,
    details,
  ].join('\n')

export const cliAskConfirm = (title: string): string => `${title}: make this change? Type y to go on: `

export const cliAskNeedsYes = (title: string): string =>
  `The assistant proposes a change (${title}). Run it in a terminal to confirm, or add --yes.`

export const CLI_API_USAGE: string = `Usage: ${CLI_BIN} api <verb> <path> [--input <json>], for example ${CLI_BIN} api GET ${API_PATHS.DASHBOARD_DOMAINS}`

export const CLI_COMPLETION_USAGE: string = `Usage: ${CLI_BIN} completion ${valuesOf(CLI_SHELLS).join('|')}`

export const CLI_PROFILE_USAGE: string = `Usage: ${CLI_BIN} profile list, or ${CLI_BIN} profile use <name>`

export const CLI_MCP_USAGE: string[] = [
  `Usage: ${CLI_BIN} mcp <action> [--profile <name>]`,
  '',
  '  serve            Serve the tools to an agent over standard input and output, with the key of the profile',
  '  tools            List the tools, one for each command',
  `  config [client]  Print the setup of a client: ${valuesOf(CLI_MCP_CLIENT_IDS).join(', ')}`,
]

export const CLI_LOGOUT_USAGE: string[] = [
  `Usage: ${CLI_BIN} logout [--profile <name>] [--all]`,
  '',
  '  Forgets the key of the active profile, or of the one --profile names.',
  '  --all forgets every profile. A key keeps working until you revoke it in the dashboard.',
]

export const CLI_WHOAMI_USAGE: string[] = [
  `Usage: ${CLI_BIN} whoami [--profile <name>]`,
  '',
  '  Shows the profile, where the key came from, the address and the workspace.',
]

export const CLI_COMMANDS_USAGE: string[] = [
  `Usage: ${CLI_BIN} commands [--json]`,
  '',
  '  Lists every command, one for each tool of the MCP server.',
]

export const CLI_HELP_USAGE: string[] = [
  `Usage: ${CLI_BIN} help [<group> [<action>]] [--json]`,
]

export const CLI_CONFIG_BUSY: string = 'Another command is changing the saved profiles. Try again.'

export const cliProfileNameBad = (name: string): string =>
  `${name} is not a profile name. Use letters, digits, dots, dashes and underscores.`

export const cliValueIsFlag = (flag: string, value: string): string =>
  `--${flag} needs a value, and ${value} is a flag. Write --${flag}=${value} to mean it as the value.`

export const cliReplaced = (profile: string): string =>
  `Profile ${profile} had a key already. It now holds the new one.`

export const cliSignedOutTo = (profile: string, next: string): string =>
  `Removed profile ${profile}. Commands now use profile ${next}. The key itself keeps working until you remove it in the dashboard.`

export const CLI_RPC_PARSE_MESSAGE: string = 'A message is one JSON object on one line.'

export const CLI_ERROR_PREFIX: string = 'error: '

export const cliNoProfile = (name: string): string =>
  `There is no profile ${name}. Run ${CLI_BIN} profile list to see them.`

export const cliUnreadableConfig = (path: string): string =>
  `The saved profiles in ${path} are not valid JSON. Fix the file or remove it, then sign in again.`

export const cliOpening = (url: string, opening: boolean): string =>
  opening
    ? `Open this address to sign in, if your browser does not open by itself:\n\n  ${url}\n`
    : `Open this address in a browser to sign in:\n\n  ${url}\n`

export const CLI_LOGIN_NOT_OFFERED: string = `This server does not offer sign-in from the browser. Make a key in the dashboard and run ${CLI_BIN} login --with-token.`

export const cliLoginUnreachable = (address: string): string =>
  `The API at ${address} could not be reached. Check the address and your connection, then run login again.`

export const cliLoginRedirected = (address: string): string =>
  `The API at ${address} answered with a redirect, which the command line does not follow. Check the address, then run login again.`

export const cliRedirected = (address: string): string =>
  `The API at ${address} answered with a redirect, which the command line does not follow, so the key never goes to another address. Check the address of the profile or of ${OPENSEND_URL_ENV}.`

export const CLI_SIGN_IN_AGAIN: string = `Run ${CLI_BIN} login to sign in again, or give another key in ${OPENSEND_KEY_ENV}.`

export const cliFlagNamesFile = (flag: string, path: string): string =>
  `--${flag} names the file ${path}, but a flag takes its value as it is written. Give the value itself, or put the whole input in a JSON file and pass --input @file.json.`

export const cliSignInRefused = (error: string): string => `The sign-in was not allowed: ${error}.`

export const cliClientName = (machine: string): string =>
  `${PRODUCT_NAME} CLI${machine ? ` on ${machine}` : ''}`

export const CLI_PAGE_BY: string = 'by'

export const CLI_PAGE_HOME_LABEL: string = `${PRODUCT_NAME} by ${APP_NAME}`

export const CLI_PAGE_SIGNED_IN: CliPageCopy = {
  title: 'Signed in',
  heading: `Signed in to ${PRODUCT_NAME}`,
  line: 'You can close this tab and go back to the terminal.',
  next: 'Try these in the terminal',
  steps: [
    { label: 'See where you are signed in', command: `${CLI_BIN} ${CLI_COMMANDS.WHOAMI}` },
    { label: 'List your domains', command: `${CLI_BIN} domains list` },
    {
      label: 'Give your agent the same tools',
      command: `${CLI_BIN} ${CLI_COMMANDS.MCP} ${CLI_MCP_ACTIONS.CONFIG}`,
    },
    { label: 'See every command', command: `${CLI_BIN} ${CLI_COMMANDS.COMMANDS}` },
  ],
}

export const CLI_PAGE_NOT_SIGNED_IN: CliPageCopy = {
  title: 'Not signed in',
  heading: 'The sign-in did not finish',
  line: 'Go back to the terminal to see why, then run login again.',
  next: 'Sign in again from the terminal',
  steps: [
    { label: 'In the browser', command: `${CLI_BIN} ${CLI_COMMANDS.LOGIN}` },
    {
      label: 'In a browser you open yourself',
      command: `${CLI_BIN} ${CLI_COMMANDS.LOGIN} --no-browser`,
    },
    { label: 'With an API key', command: `${CLI_BIN} ${CLI_COMMANDS.LOGIN} --with-token` },
  ],
}

export const cliKeyHint = (url: string): string =>
  `Create a key at ${url} and paste it here. It is not shown as you type.`

export const cliSignedIn = (workspace: string | null, profile: string, path: string): string =>
  `${workspace ? `Signed in to ${workspace}` : 'Signed in'} as profile ${profile}. The key is saved in ${path}, which only you can read.`

export const cliSignedOut = (profile: string): string =>
  `Removed profile ${profile}. The key itself keeps working until you remove it in the dashboard.`

export const cliProfileUsed = (profile: string): string => `Commands now use profile ${profile}.`

export const cliUnknownCommand = (command: string): string =>
  `There is no command ${command}. Run ${CLI_BIN} --help to see them.`

export const cliUnknownAction = (group: string, action: string): string =>
  `${group} has no action ${action}. Run ${CLI_BIN} ${group} to see its actions.`

export const cliUnknownFlag = (flag: string, command: string): string =>
  `${command} takes no ${flag}. Add --help to see what it takes.`

export const cliFlagNeedsValue = (flag: string): string => `--${flag} needs a value.`

export const cliFlagNotNumber = (flag: string): string => `--${flag} takes a number.`

export const cliFlagNotJson = (flag: string): string => `--${flag} takes JSON.`

export const cliFlagNotSwitch = (flag: string): string =>
  `--${flag} is a switch: give it alone, or as --${flag}=false.`

export const cliTooManyWords = (command: string, word: string): string =>
  `${command} does not take ${word}. Add --help to see what it takes.`

export const cliUnreadable = (path: string): string => `Could not read ${path}.`

export const cliNeedsWord = (command: string, word: string): string =>
  `${command} needs <${word}>. Add --help to see what it takes.`

export const cliNeedsYes = (command: string): string =>
  `${command} removes something for good. Run it in a terminal to confirm, or add --yes.`

export const cliConfirm = (title: string, target: string): string =>
  `${title}${target ? ` ${target}` : ''}? This cannot be undone. Type y to go on: `

export const cliMore = (shown: number, total: number | null): string =>
  `Showing ${shown}${total === null ? '' : ` of ${total}`}. Add --all to read every page.`

export const cliRemoved = (id: string): string => `Removed ${id}.`

export const cliItems = (count: number): string => `${count} ${count === 1 ? 'item' : 'items'}`

export const CLI_BUILT_IN_USAGE: Record<CliCommand, string[]> = {
  [CLI_COMMANDS.LOGIN]: CLI_LOGIN_USAGE,
  [CLI_COMMANDS.LOGOUT]: CLI_LOGOUT_USAGE,
  [CLI_COMMANDS.WHOAMI]: CLI_WHOAMI_USAGE,
  [CLI_COMMANDS.PROFILE]: [CLI_PROFILE_USAGE],
  [CLI_COMMANDS.COMMANDS]: CLI_COMMANDS_USAGE,
  [CLI_COMMANDS.HELP]: CLI_HELP_USAGE,
  [CLI_COMMANDS.API]: [CLI_API_USAGE],
  [CLI_COMMANDS.MCP]: CLI_MCP_USAGE,
  [CLI_COMMANDS.COMPLETION]: [CLI_COMPLETION_USAGE],
  [CLI_COMMANDS.ASK]: [CLI_ASK_USAGE],
}

export const cliBadVerb = (verb: string): string =>
  `${verb} is not an HTTP verb. Use ${CLI_HTTP_VERBS.join(', ')}.`

export const cliUnknownClient = (client: string): string =>
  `There is no setup for ${client}. Run ${CLI_BIN} mcp config to see the clients.`

export const cliUnknownShell = (shell: string): string =>
  `There is no completion for ${shell}. Use ${valuesOf(CLI_SHELLS).join(', ')}.`

export const cliServing = (address: string): string =>
  `Serving the ${PRODUCT_NAME} tools of ${address} over standard input and output.`

export const cliMcpPathNote = (command: string): string =>
  `The app finds ${command} in the folders of its PATH, as your shell does. If it cannot find it, start the app from a terminal where ${command} runs.`

export const CLI_MCP_FULL_PATHS_NOTE: string = `${CLI_BIN} is not installed as a command, so this setup names the program and the script by their full paths, which change when either is upgraded. Install it with npm install --global ${CLI_PACKAGE}, then print the setup again.`

export const cliMcpPinnedNote = (client: string): string =>
  `${client} does not look in the folders your shell does, so this setup names the program and the script by their full paths. Those change when Node.js or the command line is upgraded: print the setup again after an upgrade.`

export const cliMcpMissing = (address: string): string =>
  `There is no MCP server at ${address}. A server of your own that is older than this command line has it at another address: update the server to its newest version.`

export const cliMcpNpxNote = (client: string): string =>
  `${client} does not look in the folders your shell does, so it may not find npx. If it cannot start the server, install the command line with npm install --global ${CLI_PACKAGE}, then print the setup again.`

export const cliAddressRefused = (address: string): string =>
  `${address} is not an address the command line can use. Give the whole address of the API, starting with https://, or with http:// on this computer.`

export const cliFailureLines = (failure: CliFailure): string[] => [
  `${CLI_ERROR_PREFIX}${failure.message}`,
  ...(failure.status === null && failure.requestId === null
    ? []
    : [
        `  ${[
          failure.code,
          failure.status === null ? '' : `status ${failure.status}`,
          failure.requestId === null ? '' : `request ${failure.requestId}`,
        ]
          .filter(Boolean)
          .join(', ')}`,
      ]),
  ...(failure.status === CLI_SIGNED_OUT_STATUS ? [CLI_SIGN_IN_AGAIN] : []),
]

export const CLI_GLOBAL_FLAG_LINES: CliFlagLine[] = [
  { flag: '--json', meaning: 'Print JSON. It is the default when the output is not a terminal' },
  { flag: '--input <json>', meaning: 'The whole input as JSON, as @file, or - for standard input' },
  { flag: '--profile <name>', meaning: 'Use this profile instead of the active one' },
  { flag: '--yes, -y', meaning: 'Do not ask before removing something' },
  { flag: '--dry-run', meaning: 'Print the request instead of sending it' },
  { flag: '--all', meaning: 'Read every page of a list' },
  { flag: '--max <number>', meaning: 'Stop --all after this many items' },
  { flag: '--no-input', meaning: 'Never ask a question' },
  { flag: '--help, -h', meaning: 'Show help, as JSON with --json' },
  { flag: '--version', meaning: 'Print the version' },
]

export const CLI_EXIT_LINES: CliExitLine[] = [
  { code: CLI_EXITS.OK, error: null, meaning: 'It worked.' },
  {
    code: CLI_EXITS.FAILED,
    error: CLI_ERROR_CODES.FAILED,
    meaning: 'The API refused the request, or something else failed.',
  },
  {
    code: CLI_EXITS.USAGE,
    error: CLI_ERROR_CODES.USAGE,
    meaning: 'A command, a flag or a value is wrong. Nothing was sent.',
  },
  {
    code: CLI_EXITS.AUTH,
    error: CLI_ERROR_CODES.SIGNED_OUT,
    meaning:
      'No key was found, or the API answered 401 or 403: it did not take the key, or the key may not do this, which is also how a limit of the plan is refused. The JSON error says which.',
  },
  {
    code: CLI_EXITS.NOT_FOUND,
    error: CLI_ERROR_CODES.NOT_FOUND,
    meaning: 'What the command names does not exist.',
  },
  {
    code: CLI_EXITS.LIMITED,
    error: CLI_ERROR_CODES.LIMITED,
    meaning: 'Too many requests. Wait a moment, then try again.',
  },
  {
    code: CLI_EXITS.UNREACHABLE,
    error: CLI_ERROR_CODES.UNREACHABLE,
    meaning: 'The API could not be reached, or failed on its side.',
  },
  {
    code: CLI_EXITS.UNCONFIRMED,
    error: CLI_ERROR_CODES.UNCONFIRMED,
    meaning: 'A removal was not confirmed, so nothing was removed.',
  },
  { code: CLI_EXITS.INTERRUPTED, error: null, meaning: 'Stopped with Ctrl+C.' },
]

export const cliTopUsage = (groups: string): string[] => [
  `The ${PRODUCT_NAME} command line: every tool of the API as a command.`,
  '',
  `Usage: ${CLI_BIN} <command> [flags]`,
  '',
  'Sign in:',
  '  login                     Sign in from the browser, and save the key as a profile',
  '  logout                    Remove a profile',
  '  whoami                    Show the workspace the key belongs to',
  '  profile list|use          List the profiles, or choose the one to use',
  '',
  'The API:',
  `  <group> <action>          Call one method, for example ${CLI_BIN} emails send`,
  '  commands                  List every command',
  '  api <verb> <path>         Send a request of your own',
  '  ask "<question>"          Ask the assistant, and confirm a change it proposes',
  '',
  'Agents and the shell:',
  '  mcp serve|tools|config    Serve the tools to an agent, list them, or print a setup',
  '  completion bash|zsh|fish  Print the completion script of a shell',
  '',
  'Groups:',
  groups,
  '',
  'Flags:',
  ...CLI_GLOBAL_FLAG_LINES.map((line) => `  ${line.flag.padEnd(CLI_USAGE_PAD)}  ${line.meaning}`),
  '',
  `Run ${CLI_BIN} <group> to see its actions.`,
  `${OPENSEND_KEY_ENV}, with ${OPENSEND_URL_ENV}, wins over the active profile.`,
]

export const cliGroupUsage = (group: string): string[] => [
  `Usage: ${CLI_BIN} ${group} <action> [flags]`,
  '',
]

export const cliGroupFoot = (group: string, action: string): string[] => [
  '',
  `Add --help after an action to see its flags, for example ${CLI_BIN} ${group} ${action} --help.`,
]

export const cliMethodUsage = (command: string, words: string[], flags: boolean): string =>
  `Usage: ${[command, ...words.map((word) => `<${word}>`)].join(' ')}${flags ? ' [flags]' : ''}`

export const CLI_FLAGS_HEADING: string = 'Flags:'

export const CLI_NEEDED_MARK: string = ' (needed)'

export const CLI_DESTROY_NOTE: string =
  'It asks before it removes anything. Add --yes to skip the question.'

export const cliMethodRequest = (request: string): string => `Request: ${request}.`

export const cliMethodDocs = (docs: string): string => `Docs: ${docs}`

export const CLI_METHOD_FOOT: string =
  'Every command also takes --json, --input, --dry-run and --profile.'

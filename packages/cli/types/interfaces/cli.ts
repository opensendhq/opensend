import type {
  CliCompletionGroup,
  CliErrorCode,
  CliKeySource,
  CliMcpClientId,
} from '#cli/types/types/cli'
import type { CliPageCopy } from '#cli/types/interfaces/cli-page'
import type { OpenSendConfig } from '@open-send/sdk/types/interfaces/client'
import type { OpenSendFieldKind } from '@open-send/sdk/types/types/methods'
import type { OpenSendFetch } from '@open-send/sdk/types/types/client'

export interface CliIo {
  out: (text: string) => void
  err: (text: string) => void
  env: Record<string, string | undefined>
  home: string
  fetch?: OpenSendFetch
  tty?: boolean
  columns?: number
  ask?: (question: string) => Promise<string>
  askSecret?: (question: string) => Promise<string>
  read?: () => Promise<string>
  lines?: () => AsyncIterable<string>
  openUrl?: (url: string) => Promise<boolean>
  machine?: string
  self?: CliSelf
  temp?: string
  sleep?: (ms: number) => Promise<void>
  timeoutMs?: number
}

export interface CliSelf {
  command: string
  args: string[]
}

export interface CliKeys {
  setRawMode: (raw: boolean) => unknown
  setEncoding: (encoding: BufferEncoding) => unknown
  resume: () => unknown
  pause: () => unknown
  on: (event: string, listener: (chunk: string) => void) => unknown
  off: (event: string, listener: (chunk: string) => void) => unknown
}

export interface CliProfile {
  apiKey: string
  baseUrl?: string
  workspace?: string
}

export interface CliConfig {
  active?: string
  profiles: Record<string, CliProfile>
}

export interface CliFlagSpec {
  switches: readonly string[]
  values: readonly string[]
}

export interface CliParsed {
  words: string[]
  flags: Record<string, string[]>
  unknown: string[]
}

export interface CliSession {
  profile: string | null
  source: CliKeySource
  config: OpenSendConfig
}

export interface CliCredentials {
  profile: string | null
  source: CliKeySource
  apiKey: string
  baseUrl: string
}

export interface CliCommands {
  LOGIN: 'login'
  LOGOUT: 'logout'
  WHOAMI: 'whoami'
  PROFILE: 'profile'
  COMMANDS: 'commands'
  HELP: 'help'
  API: 'api'
  MCP: 'mcp'
  COMPLETION: 'completion'
  ASK: 'ask'
}

export interface CliAskProposal {
  call: string
  title: string
  description: string
  effect: string
  input: Record<string, unknown>
  shown?: Record<string, unknown>
  batch?: Record<string, unknown>[]
}

export interface CliAskAnswer {
  text: string
  proposal: CliAskProposal | null
  result: Record<string, unknown> | null
}

export interface CliFlags {
  HELP: 'help'
  JSON: 'json'
  PROFILE: 'profile'
  INPUT: 'input'
  YES: 'yes'
  DRY_RUN: 'dryRun'
  ALL: 'all'
  MAX: 'max'
  NO_INPUT: 'noInput'
  VERSION: 'version'
  WITH_TOKEN: 'withToken'
  NO_BROWSER: 'noBrowser'
  API_URL: 'apiUrl'
}

export interface CliExits {
  OK: 0
  FAILED: 1
  USAGE: 2
  AUTH: 3
  NOT_FOUND: 4
  LIMITED: 5
  UNREACHABLE: 6
  UNCONFIRMED: 7
  INTERRUPTED: 130
}

export interface CliErrorCodes {
  USAGE: 'usage'
  SIGNED_OUT: 'signed_out'
  UNCONFIRMED: 'unconfirmed'
  UNEXPECTED: 'unexpected'
  FAILED: 'failed'
  NOT_FOUND: 'not_found'
  LIMITED: 'rate_limited'
  UNREACHABLE: 'unreachable'
}

export interface CliKeySources {
  PROFILE: 'profile'
  ENV: 'env'
}

export interface CliProfileActions {
  LIST: 'list'
  USE: 'use'
}

export interface CliMcpActions {
  SERVE: 'serve'
  TOOLS: 'tools'
  CONFIG: 'config'
}

export interface CliShells {
  BASH: 'bash'
  ZSH: 'zsh'
  FISH: 'fish'
}

export interface CliMcpClients {
  CLAUDE_CODE: 'claude-code'
  CLAUDE_DESKTOP: 'claude-desktop'
  CURSOR: 'cursor'
  GROK_BUILD: 'grok-build'
  VSCODE: 'vscode'
  CODEX: 'codex'
  GEMINI: 'gemini'
}

export interface CliPageFields {
  AFTER: 'after'
  BEFORE: 'before'
  CURSOR: 'cursor'
  OFFSET: 'offset'
  LIMIT: 'limit'
}

export interface CliMcpClient {
  id: CliMcpClientId
  aliases: CliMcpClientId[]
  name: string
  how: string
  inheritsPath: boolean
  config: (server: string, command: string, args: readonly string[]) => string
}

export interface CliFailure {
  code: string
  message: string
  status: number | null
  requestId: string | null
}

export interface CliFailureAnswer {
  error: CliFailure
}

export interface CliFlagHelp {
  flag: string
  kind: OpenSendFieldKind
  required: boolean
  description: string
}

export interface CliMethodHelp {
  command: string
  title: string
  description: string
  effect: string
  tool: string | null
  request: string
  docs: string
  arguments: string[]
  flags: CliFlagHelp[]
}

export interface CliGroupHelp {
  group: string
  commands: CliCommandSummary[]
}

export interface CliTopHelp {
  version: string
  groups: string[]
  commands: CliCommandSummary[]
}

export interface CliBuiltInHelp {
  command: string
  usage: string[]
}

export interface CliCommandSummary {
  command: string
  title: string
  effect: string
  tool: string | null
}

export interface CliListAnswer {
  data: unknown[]
  total?: number
  hasMore?: boolean
  next?: string | null
}

export interface CliAccount {
  kind?: string
  user?: CliAccountUser | null
  workspaces?: CliAccountWorkspace[]
}

export interface CliAccountUser {
  email?: string
}

export interface CliAccountWorkspace {
  name?: string
  role?: string
  current?: boolean
}

export interface CliRpcError {
  code: number
  message: string
}

export interface CliRpcFault {
  jsonrpc: string
  id: unknown
  error: CliRpcError
}

export interface CliCallback {
  code: string | null
  error: string | null
}

export interface CliCallbackServer {
  port: number
  state: string
  answer: Promise<CliCallback>
  show: (copy: CliPageCopy) => Promise<void>
  close: () => void
}

export interface CliPkce {
  verifier: string
  challenge: string
}

export interface CliFlagLine {
  flag: string
  meaning: string
}

export interface CliExitLine {
  code: number
  error: CliErrorCode | null
  meaning: string
}

export interface CliPosted {
  status: number
  body: unknown
}

export interface CliLauncher {
  command: string
  args: string[]
  note: string
}

export interface CliCompletionAction {
  name: string
  words: string[]
  flags: string[]
}

export interface CliCompletionTree {
  bin: string
  top: string[]
  groups: CliCompletionGroup[]
  flags: string[]
}

export interface CliWideRange {
  from: number
  to: number
}

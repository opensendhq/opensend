import {
  CLI_ACCEPTED_STATUS,
  CLI_AGENT,
  CLI_BIN,
  CLI_BUNX_PREFIX,
  CLI_CLIENT_COLUMNS,
  CLI_COMMANDS,
  CLI_FLAGS,
  CLI_JSON_TYPE,
  CLI_MCP_ACTIONS,
  CLI_MCP_MISSING_STATUSES,
  CLI_NODE_MODULES,
  CLI_NPX,
  CLI_NPX_CACHE,
  CLI_NPX_YES,
  CLI_PACKAGE,
  CLI_POST_VERB,
  CLI_PROFILE_FLAG,
  CLI_REDIRECT,
  CLI_RPC_PARSE_ERROR,
  CLI_RPC_SERVER_ERROR,
  CLI_RPC_VERSION,
  CLI_TOOL_COLUMNS,
} from '#cli/constants/cli'
import {
  CLI_MCP_FULL_PATHS_NOTE,
  CLI_MCP_USAGE,
  CLI_NO_STDIN,
  CLI_RPC_PARSE_MESSAGE,
  cliMcpMissing,
  cliMcpNpxNote,
  cliMcpPathNote,
  cliMcpPinnedNote,
  cliNoProfile,
  cliRedirected,
  cliServing,
  cliUnknownAction,
  cliUnknownClient,
} from '#cli/constants/cli-copy'
import { CLI_MCP_CLIENTS, CLI_MCP_SERVE_ARGS } from '#cli/constants/cli-mcp'
import { lastOf } from '#cli/lib/args'
import { profileNamed, readConfig } from '#cli/lib/config'
import { usageError } from '#cli/lib/failure'
import { jsonOf } from '#cli/lib/methods'
import { commandMethods, commandOf } from '#cli/lib/names'
import { printJson, tableOf, widthOf } from '#cli/lib/output'
import { redirected, sessionOf } from '#cli/lib/session'
import { isRecord } from '#cli/lib/values'
import type {
  CliIo,
  CliLauncher,
  CliMcpClient,
  CliParsed,
  CliRpcFault,
} from '#cli/types/interfaces/cli'
import type { CliClientRow, CliToolRow } from '#cli/types/types/cli'
import {
  OPENSEND_NETWORK_MESSAGE,
  OPENSEND_TIMEOUT_MESSAGE,
  OPENSEND_UNEXPECTED_MESSAGE,
} from '@open-send/sdk/constants/client'
import type { OpenSendConfig } from '@open-send/sdk/types/interfaces/client'
import { mcpAddressOf } from '@repo/api/constants/mcp-address'
import { existsSync } from 'node:fs'
import { delimiter, join, sep } from 'node:path'

const faultOf = (id: unknown, code: number, message: string): string => {
  const fault: CliRpcFault = { jsonrpc: CLI_RPC_VERSION, id, error: { code, message } }
  return JSON.stringify(fault)
}

const refusalOf = (text: string): string => {
  try {
    const body: unknown = JSON.parse(text)
    return isRecord(body) && isRecord(body.error) && typeof body.error.message === 'string'
      ? body.error.message
      : OPENSEND_UNEXPECTED_MESSAGE
  } catch {
    return OPENSEND_UNEXPECTED_MESSAGE
  }
}

const refusalAt = (baseUrl: string, address: string, answer: Response, body: string): string => {
  if (redirected(answer)) return cliRedirected(baseUrl)
  return CLI_MCP_MISSING_STATUSES.includes(answer.status) ? cliMcpMissing(address) : refusalOf(body)
}

export const forwarded = async (
  config: OpenSendConfig,
  text: string,
): Promise<string | null> => {
  let message: unknown
  try {
    message = JSON.parse(text)
  } catch {
    return faultOf(null, CLI_RPC_PARSE_ERROR, CLI_RPC_PARSE_MESSAGE)
  }
  const id = isRecord(message) && message.id !== undefined ? message.id : null
  const notice = isRecord(message) && message.id === undefined
  const timeout = AbortSignal.timeout(config.timeoutMs)
  const address = mcpAddressOf(config.baseUrl)
  try {
    const answer = await config.fetch(address, {
      method: CLI_POST_VERB,
      headers: {
        authorization: `Bearer ${config.apiKey}`,
        accept: CLI_JSON_TYPE,
        'content-type': CLI_JSON_TYPE,
        'user-agent': CLI_AGENT,
      },
      body: text,
      redirect: CLI_REDIRECT,
      signal: timeout,
    })
    if (answer.status === CLI_ACCEPTED_STATUS) return null
    const body = await answer.text()
    if (answer.ok) return JSON.stringify(JSON.parse(body))
    if (notice) return null
    return faultOf(id, CLI_RPC_SERVER_ERROR, refusalAt(config.baseUrl, address, answer, body))
  } catch {
    if (notice) return null
    const reason = timeout.aborted ? OPENSEND_TIMEOUT_MESSAGE : OPENSEND_NETWORK_MESSAGE
    return faultOf(id, CLI_RPC_SERVER_ERROR, reason)
  }
}

const serve = async (io: CliIo, parsed: CliParsed): Promise<void> => {
  const session = await sessionOf(io, parsed)
  const lines = io.lines
  if (!lines) throw usageError(CLI_NO_STDIN)
  io.err(cliServing(session.config.baseUrl))
  const pending = new Set<Promise<void>>()
  for await (const line of lines()) {
    const text = line.trim()
    if (!text) continue
    const task = forwarded(session.config, text).then((answer) => {
      if (answer !== null) io.out(answer)
    })
    pending.add(task)
    void task.finally(() => pending.delete(task))
  }
  await Promise.all(pending)
}

const printTools = (io: CliIo, json: boolean): void => {
  const rows: CliToolRow[] = commandMethods().map((method) => ({
    tool: method.tool ?? '',
    command: commandOf(method),
    title: method.title,
    effect: method.effect,
  }))
  if (json) printJson(io, rows)
  else io.out(tableOf(rows, CLI_TOOL_COLUMNS, widthOf(io)).join('\n'))
}

const installed = (io: CliIo): boolean =>
  (io.env.PATH ?? '')
    .split(delimiter)
    .filter((folder) => folder !== '' && !folder.split(sep).includes(CLI_NODE_MODULES))
    .some((folder) => existsSync(join(folder, CLI_BIN)))

const temporary = (io: CliIo, script: string): boolean => {
  const folders = script.split(sep)
  return (
    folders.includes(CLI_NPX_CACHE) ||
    folders.some((folder) => folder.startsWith(CLI_BUNX_PREFIX)) ||
    (io.temp !== undefined && script.startsWith(`${io.temp}${sep}`))
  )
}

const launcherOf = (io: CliIo, client: CliMcpClient): CliLauncher => {
  const script = io.self?.args[0]
  if (!io.self || script === undefined || (client.inheritsPath && installed(io))) {
    return { command: CLI_BIN, args: [], note: cliMcpPathNote(CLI_BIN) }
  }
  if (temporary(io, script)) {
    return {
      command: CLI_NPX,
      args: [CLI_NPX_YES, CLI_PACKAGE],
      note: client.inheritsPath ? cliMcpPathNote(CLI_NPX) : cliMcpNpxNote(client.name),
    }
  }
  return {
    command: io.self.command,
    args: io.self.args,
    note: client.inheritsPath ? CLI_MCP_FULL_PATHS_NOTE : cliMcpPinnedNote(client.name),
  }
}

const printSetup = async (
  io: CliIo,
  parsed: CliParsed,
  client: string | undefined,
  json: boolean,
): Promise<void> => {
  if (client === undefined) {
    const rows: CliClientRow[] = CLI_MCP_CLIENTS.map((entry) => ({
      client: entry.id,
      name: entry.name,
    }))
    if (json) printJson(io, rows)
    else io.out(tableOf(rows, CLI_CLIENT_COLUMNS, widthOf(io)).join('\n'))
    return
  }
  const entry = CLI_MCP_CLIENTS.find(
    (candidate) => candidate.id === client || candidate.aliases.some((alias) => alias === client),
  )
  if (!entry) throw usageError(cliUnknownClient(client))
  const profile = lastOf(parsed, CLI_FLAGS.PROFILE)
  if (profile !== undefined && !profileNamed(await readConfig(io), profile)) {
    throw usageError(cliNoProfile(profile))
  }
  const launcher = launcherOf(io, entry)
  const args = [
    ...launcher.args,
    ...CLI_MCP_SERVE_ARGS,
    ...(profile === undefined ? [] : [CLI_PROFILE_FLAG, profile]),
  ]
  io.err(entry.how)
  io.out(entry.config(CLI_BIN, launcher.command, args))
  io.err(launcher.note)
}

export const mcp = async (io: CliIo, parsed: CliParsed): Promise<void> => {
  const [, action, client] = parsed.words
  const json = jsonOf(io, parsed)
  if (action === undefined) {
    io.out(CLI_MCP_USAGE.join('\n'))
    return
  }
  if (action === CLI_MCP_ACTIONS.SERVE) await serve(io, parsed)
  else if (action === CLI_MCP_ACTIONS.TOOLS) printTools(io, json)
  else if (action === CLI_MCP_ACTIONS.CONFIG) await printSetup(io, parsed, client, json)
  else throw usageError(cliUnknownAction(CLI_COMMANDS.MCP, action))
}

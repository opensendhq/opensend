import {
  CLI_COMMANDS,
  CLI_INDENT,
  CLI_MCP_ACTIONS,
  CLI_MCP_CLIENT_IDS,
  CLI_SHELL_SAFE,
  CLI_SINGLE_QUOTE,
  CLI_SINGLE_QUOTE_ESCAPED,
} from '#cli/constants/cli'
import type { CliMcpClient } from '#cli/types/interfaces/cli'

export const CLI_MCP_SERVE_ARGS: string[] = [CLI_COMMANDS.MCP, CLI_MCP_ACTIONS.SERVE]

export const CLI_MCP_STDIO: string = 'stdio'

const serversJson = (server: string, command: string, args: readonly string[]): string =>
  JSON.stringify({ mcpServers: { [server]: { command, args } } }, null, CLI_INDENT)

const shellWord = (word: string): string =>
  CLI_SHELL_SAFE.test(word)
    ? word
    : `${CLI_SINGLE_QUOTE}${word.replaceAll(CLI_SINGLE_QUOTE, CLI_SINGLE_QUOTE_ESCAPED)}${CLI_SINGLE_QUOTE}`

const quotedList = (words: readonly string[]): string =>
  words.map((word) => JSON.stringify(word)).join(', ')

export const CLI_MCP_CLIENTS: CliMcpClient[] = [
  {
    id: CLI_MCP_CLIENT_IDS.CLAUDE_CODE,
    name: 'Claude Code',
    how: 'Run this in a terminal:',
    inheritsPath: true,
    config: (server, command, args) =>
      `claude mcp add --scope user ${server} -- ${[command, ...args].map(shellWord).join(' ')}`,
  },
  {
    id: CLI_MCP_CLIENT_IDS.CLAUDE_DESKTOP,
    name: 'Claude Desktop',
    how: 'Add this to claude_desktop_config.json, which Settings, Developer, Edit Config opens:',
    inheritsPath: false,
    config: serversJson,
  },
  {
    id: CLI_MCP_CLIENT_IDS.CURSOR,
    name: 'Cursor',
    how: 'Add this to ~/.cursor/mcp.json, or to .cursor/mcp.json in a project:',
    inheritsPath: true,
    config: serversJson,
  },
  {
    id: CLI_MCP_CLIENT_IDS.VSCODE,
    name: 'VS Code',
    how: 'Add this to .vscode/mcp.json in a project:',
    inheritsPath: true,
    config: (server, command, args) =>
      JSON.stringify(
        { servers: { [server]: { type: CLI_MCP_STDIO, command, args } } },
        null,
        CLI_INDENT,
      ),
  },
  {
    id: CLI_MCP_CLIENT_IDS.CODEX,
    name: 'Codex',
    how: 'Add this to ~/.codex/config.toml:',
    inheritsPath: true,
    config: (server, command, args) =>
      `[mcp_servers.${server}]\ncommand = ${JSON.stringify(command)}\nargs = [${quotedList(args)}]`,
  },
  {
    id: CLI_MCP_CLIENT_IDS.GEMINI,
    name: 'Gemini CLI',
    how: 'Add this to ~/.gemini/settings.json:',
    inheritsPath: true,
    config: serversJson,
  },
]

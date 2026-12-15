import {
  CLI_BIN,
  CLI_BUILT_IN_SPECS,
  CLI_COMMANDS,
  CLI_EXITS,
  CLI_FLAG_EQUALS,
  CLI_FLAGS,
  CLI_JSON_FLAG,
  CLI_JSON_OFF,
  CLI_TOP_SPEC,
  CLI_VERSION,
} from '#cli/constants/cli'
import {
  CLI_BUILT_IN_USAGE,
  cliFailureLines,
  cliUnknownAction,
  cliUnknownCommand,
} from '#cli/constants/cli-copy'
import { login, logout, profiles, whoami } from '#cli/lib/account'
import { ask } from '#cli/lib/ask'
import { checkedArgs, commandWordsOf, globalSpec, has, methodSpecOf } from '#cli/lib/args'
import { completion } from '#cli/lib/completion'
import { exitOf, failureOf, usageError } from '#cli/lib/failure'
import { printCommands, printGroupHelp, printMethodHelp, printTopHelp } from '#cli/lib/help'
import { mcp } from '#cli/lib/mcp'
import { jsonOf, runMethod } from '#cli/lib/methods'
import { actionOf, commandOf, methodsIn } from '#cli/lib/names'
import { cleanText, jsonText, printJson } from '#cli/lib/output'
import { raw } from '#cli/lib/raw'
import type { CliBuiltInHelp, CliFailureAnswer, CliIo, CliParsed } from '#cli/types/interfaces/cli'
import type { CliCommand } from '#cli/types/types/cli'
import { valuesOf } from '@repo/api/constants/sets'

const builtInOf = (word: string): CliCommand | undefined =>
  valuesOf(CLI_COMMANDS).find((command) => command === word)

const printBuiltInHelp = (io: CliIo, command: CliCommand, json: boolean): void => {
  const help: CliBuiltInHelp = { command: `${CLI_BIN} ${command}`, usage: CLI_BUILT_IN_USAGE[command] }
  if (json) printJson(io, help)
  else io.out(help.usage.join('\n'))
}

const helped = (io: CliIo, parsed: CliParsed): void => {
  const json = has(parsed, CLI_FLAGS.JSON)
  const [, group, action] = parsed.words
  if (group === undefined) {
    printTopHelp(io, json)
    return
  }
  const builtIn = builtInOf(group)
  if (builtIn) {
    printBuiltInHelp(io, builtIn, json)
    return
  }
  const methods = methodsIn(group)
  if (methods.length === 0) throw usageError(cliUnknownCommand(group))
  const method = action === undefined ? undefined : methods.find((one) => actionOf(one) === action)
  if (action === undefined) printGroupHelp(io, group, methods, json)
  else if (method) printMethodHelp(io, method, json)
  else throw usageError(cliUnknownAction(group, action))
}

const runBuiltIn = async (io: CliIo, argv: readonly string[], command: CliCommand): Promise<void> => {
  const parsed = checkedArgs(argv, CLI_BUILT_IN_SPECS[command], `${CLI_BIN} ${command}`)
  if (command === CLI_COMMANDS.HELP) {
    helped(io, parsed)
    return
  }
  if (has(parsed, CLI_FLAGS.HELP)) {
    printBuiltInHelp(io, command, has(parsed, CLI_FLAGS.JSON))
    return
  }
  if (command === CLI_COMMANDS.LOGIN) await login(io, parsed)
  else if (command === CLI_COMMANDS.LOGOUT) await logout(io, parsed)
  else if (command === CLI_COMMANDS.WHOAMI) await whoami(io, parsed)
  else if (command === CLI_COMMANDS.PROFILE) await profiles(io, parsed)
  else if (command === CLI_COMMANDS.COMMANDS) printCommands(io, jsonOf(io, parsed))
  else if (command === CLI_COMMANDS.API) await raw(io, parsed)
  else if (command === CLI_COMMANDS.MCP) await mcp(io, parsed)
  else if (command === CLI_COMMANDS.ASK) await ask(io, parsed)
  else completion(io, parsed)
}

const routed = async (argv: readonly string[], io: CliIo): Promise<void> => {
  const [command, second] = commandWordsOf(argv)
  if (command === undefined) {
    const parsed = checkedArgs(argv, CLI_TOP_SPEC, CLI_BIN)
    if (has(parsed, CLI_FLAGS.VERSION)) io.out(CLI_VERSION)
    else printTopHelp(io, has(parsed, CLI_FLAGS.JSON))
    return
  }
  const builtIn = builtInOf(command)
  if (builtIn) {
    await runBuiltIn(io, argv, builtIn)
    return
  }
  const methods = methodsIn(command)
  if (methods.length === 0) throw usageError(cliUnknownCommand(command))
  if (second === undefined) {
    const parsed = checkedArgs(argv, globalSpec(), `${CLI_BIN} ${command}`)
    printGroupHelp(io, command, methods, has(parsed, CLI_FLAGS.JSON))
    return
  }
  const method = methods.find((one) => actionOf(one) === second)
  if (!method) throw usageError(cliUnknownAction(command, second))
  await runMethod(io, method, checkedArgs(argv, methodSpecOf(method), commandOf(method)))
}

const jsonAsked = (argv: readonly string[]): boolean =>
  argv.some(
    (token) =>
      token === CLI_JSON_FLAG ||
      (token.startsWith(`${CLI_JSON_FLAG}${CLI_FLAG_EQUALS}`) && token !== CLI_JSON_OFF),
  )

export const runCli = async (argv: readonly string[], io: CliIo): Promise<number> => {
  try {
    await routed(argv, io)
    return CLI_EXITS.OK
  } catch (cause) {
    const failure = failureOf(cause)
    if (jsonAsked(argv)) {
      const answer: CliFailureAnswer = { error: failure }
      io.err(jsonText(answer))
    } else {
      io.err(cliFailureLines(failure).map(cleanText).join('\n'))
    }
    return exitOf(cause)
  }
}

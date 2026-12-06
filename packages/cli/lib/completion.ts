import {
  CLI_BIN,
  CLI_BUILT_IN_SPECS,
  CLI_COMMANDS,
  CLI_FLAG_MARK,
  CLI_GLOBAL_SWITCHES,
  CLI_GLOBAL_VALUES,
  CLI_MCP_ACTIONS,
  CLI_MCP_CLIENT_IDS,
  CLI_PROFILE_ACTIONS,
  CLI_SHELLS,
} from '#cli/constants/cli'
import {
  CLI_COMPLETION_HINTS,
  cliBashCompletion,
  cliFishCompletion,
  cliZshCompletion,
} from '#cli/constants/cli-completion'
import { CLI_COMPLETION_USAGE, cliUnknownShell } from '#cli/constants/cli-copy'
import { usageError } from '#cli/lib/failure'
import { actionOf, fieldsOf, groupsOf, kebabOf, methodsIn } from '#cli/lib/names'
import type {
  CliCompletionAction,
  CliCompletionTree,
  CliIo,
  CliParsed,
} from '#cli/types/interfaces/cli'
import type { CliCommand, CliCompletionGroup } from '#cli/types/types/cli'
import { valuesOf } from '@repo/api/constants/sets'

const actionsOf = (names: readonly string[]): CliCompletionAction[] =>
  names.map((name) => ({ name, words: [], flags: [] }))

const flagsOf = (command: CliCommand): string[] => {
  const spec = CLI_BUILT_IN_SPECS[command]
  return [...spec.switches, ...spec.values].map((flag) => `${CLI_FLAG_MARK}${kebabOf(flag)}`)
}

const builtInGroup = (command: CliCommand, actions: CliCompletionAction[]): CliCompletionGroup => ({
  name: command,
  actions: actions.length > 0 ? actions : actionsOf(flagsOf(command)),
})

export const completionTreeOf = (): CliCompletionTree => {
  const groups = groupsOf()
  const builtIns = valuesOf(CLI_COMMANDS)
  return {
    bin: CLI_BIN,
    top: [...builtIns, ...groups],
    groups: [
      ...groups.map((group) => ({
        name: group,
        actions: methodsIn(group).map((method) => ({
          name: actionOf(method),
          words: [],
          flags: fieldsOf(method).map((field) => kebabOf(field.name)),
        })),
      })),
      builtInGroup(CLI_COMMANDS.PROFILE, actionsOf(valuesOf(CLI_PROFILE_ACTIONS))),
      builtInGroup(
        CLI_COMMANDS.MCP,
        valuesOf(CLI_MCP_ACTIONS).map((name) => ({
          name,
          words: name === CLI_MCP_ACTIONS.CONFIG ? valuesOf(CLI_MCP_CLIENT_IDS) : [],
          flags: [],
        })),
      ),
      builtInGroup(CLI_COMMANDS.COMPLETION, actionsOf(valuesOf(CLI_SHELLS))),
      builtInGroup(CLI_COMMANDS.HELP, actionsOf([...builtIns, ...groups])),
      builtInGroup(CLI_COMMANDS.LOGIN, []),
      builtInGroup(CLI_COMMANDS.LOGOUT, []),
      builtInGroup(CLI_COMMANDS.WHOAMI, []),
      builtInGroup(CLI_COMMANDS.API, []),
    ],
    flags: [...CLI_GLOBAL_SWITCHES, ...CLI_GLOBAL_VALUES].map(kebabOf),
  }
}

export const completion = (io: CliIo, parsed: CliParsed): void => {
  const [, shell] = parsed.words
  if (shell === undefined) {
    io.out([CLI_COMPLETION_USAGE, '', ...CLI_COMPLETION_HINTS].join('\n'))
    return
  }
  const tree = completionTreeOf()
  if (shell === CLI_SHELLS.BASH) io.out(cliBashCompletion(tree))
  else if (shell === CLI_SHELLS.ZSH) io.out(cliZshCompletion(tree))
  else if (shell === CLI_SHELLS.FISH) io.out(cliFishCompletion(tree))
  else throw usageError(cliUnknownShell(shell))
}

import { CLI_BIN, CLI_FLAG_MARK } from '#cli/constants/cli'
import type { CliCompletionTree } from '#cli/types/interfaces/cli'

const spaced = (words: readonly string[]): string => words.join(' ')

const marked = (flags: readonly string[]): string[] =>
  flags.map((flag) => `${CLI_FLAG_MARK}${flag}`)

const offered = (words: readonly string[]): string =>
  `COMPREPLY=($(compgen -W "${spaced(words)}" -- "$word"))`

export const cliBashCompletion = (tree: CliCompletionTree): string =>
  [
    `_${tree.bin}() {`,
    '  local word="${COMP_WORDS[COMP_CWORD]}"',
    '  if [ "$COMP_CWORD" -eq 1 ]; then',
    `    ${offered([...tree.top, ...marked(tree.flags)])}`,
    '    return',
    '  fi',
    '  if [ "$COMP_CWORD" -eq 2 ]; then',
    '    case "${COMP_WORDS[1]}" in',
    ...tree.groups.map(
      (group) => `      ${group.name}) ${offered(group.actions.map((action) => action.name))} ;;`,
    ),
    '    esac',
    '    return',
    '  fi',
    '  case "${COMP_WORDS[1]} ${COMP_WORDS[2]}" in',
    ...tree.groups.flatMap((group) =>
      group.actions.map(
        (action) =>
          `    "${group.name} ${action.name}") ${offered([...action.words, ...marked([...action.flags, ...tree.flags])])} ;;`,
      ),
    ),
    `    *) ${offered(marked(tree.flags))} ;;`,
    '  esac',
    '}',
    `complete -F _${tree.bin} ${tree.bin}`,
  ].join('\n')

export const cliZshCompletion = (tree: CliCompletionTree): string =>
  [
    '(( $+functions[compdef] )) || { autoload -Uz compinit && compinit }',
    'autoload -U +X bashcompinit && bashcompinit',
    cliBashCompletion(tree),
  ].join('\n')

export const cliFishCompletion = (tree: CliCompletionTree): string =>
  [
    `complete -c ${tree.bin} -f`,
    `complete -c ${tree.bin} -n "__fish_use_subcommand" -a "${spaced(tree.top)}"`,
    ...tree.groups.map(
      (group) =>
        `complete -c ${tree.bin} -n "__fish_seen_subcommand_from ${group.name}; and test (count (commandline -opc)) -eq 2" -a "${spaced(group.actions.map((action) => action.name))}"`,
    ),
    ...tree.groups.flatMap((group) =>
      group.actions
        .filter((action) => action.words.length > 0)
        .map(
          (action) =>
            `complete -c ${tree.bin} -n "__fish_seen_subcommand_from ${group.name}; and __fish_seen_subcommand_from ${action.name}" -a "${spaced(action.words)}"`,
        ),
    ),
    ...tree.groups.flatMap((group) =>
      group.actions.flatMap((action) =>
        action.flags.map(
          (flag) =>
            `complete -c ${tree.bin} -n "__fish_seen_subcommand_from ${group.name}; and __fish_seen_subcommand_from ${action.name}" -l ${flag}`,
        ),
      ),
    ),
    ...tree.flags.map((flag) => `complete -c ${tree.bin} -l ${flag}`),
  ].join('\n')

export const CLI_COMPLETION_HINTS: string[] = [
  `bash: add  source <(${CLI_BIN} completion bash)  to ~/.bashrc`,
  `zsh:  add  source <(${CLI_BIN} completion zsh)  to ~/.zshrc`,
  `fish: run  ${CLI_BIN} completion fish > ~/.config/fish/completions/${CLI_BIN}.fish`,
]

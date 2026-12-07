import { basename, dirname, join, resolve } from 'node:path'

import {
  SEPARATION_MANIFEST,
  SEPARATION_MESSAGES,
  SEPARATION_NO_WORKER,
  SEPARATION_RULE_NAMES,
  SEPARATION_SCRIPT_BREAK,
  SEPARATION_SCRIPT_CONFIG_FLAGS,
  SEPARATION_SCRIPT_DEFAULT_CONFIGS,
  SEPARATION_SCRIPT_FLAG_VALUE,
  SEPARATION_SCRIPT_NO_CONFIG,
  SEPARATION_SCRIPT_QUOTES,
  SEPARATION_SCRIPT_SHIP_VERBS,
  SEPARATION_SCRIPT_TOOL,
  SEPARATION_SCRIPTS_KEY,
  SEPARATION_SPACES,
} from '@/worker-separation/constants'
import { idOf, isFile, readJson, recordOf } from '@/worker-separation/files'
import type {
  SeparationProblem,
  SeparationScriptCommand,
  SeparationWorkerConfig,
} from '@/worker-separation/types'

const verbAt = (words: string[]): number[] => {
  for (const verb of SEPARATION_SCRIPT_SHIP_VERBS) {
    for (let at = 0; at + verb.length <= words.length; at += 1) {
      if (verb.every((word, index) => words[at + index] === word)) {
        return verb.map((_, index) => at + index)
      }
    }
  }
  return []
}

const commandOf = (words: string[]): SeparationScriptCommand => {
  const configs: string[] = []
  const others: string[] = []
  for (let at = 0; at < words.length; at += 1) {
    const word = words[at]
    const flag = SEPARATION_SCRIPT_CONFIG_FLAGS.find(
      (name) => word === name || word.startsWith(`${name}${SEPARATION_SCRIPT_FLAG_VALUE}`),
    )
    if (flag === undefined) others.push(word)
    else if (word === flag) {
      at += 1
      configs.push(words[at] ?? '')
    } else configs.push(word.slice(flag.length + SEPARATION_SCRIPT_FLAG_VALUE.length))
  }
  const verb = verbAt(others)
  return {
    configs,
    extras: others.filter((_, index) => !verb.includes(index)),
    ships: verb.length > 0,
  }
}

export const scriptCommands = (script: string): SeparationScriptCommand[] =>
  script.split(SEPARATION_SCRIPT_BREAK).flatMap((segment) => {
    const words = segment
      .replace(SEPARATION_SCRIPT_QUOTES, '')
      .split(SEPARATION_SPACES)
      .filter((word) => word !== '')
    const tool = words.findIndex((word) => SEPARATION_SCRIPT_TOOL.test(basename(word)))
    return tool === -1 ? [] : [commandOf(words.slice(tool + 1))]
  })

const namedConfigs = (command: SeparationScriptCommand, folder: string): string[] => {
  if (command.configs.length > 0) return command.configs.map((config) => resolve(folder, config))
  if (!command.ships) return []
  const found = SEPARATION_SCRIPT_DEFAULT_CONFIGS.map((name) => join(folder, name)).find(isFile)
  return [found ?? join(folder, SEPARATION_SCRIPT_NO_CONFIG)]
}

export const scriptProblems = (
  files: string[],
  configs: SeparationWorkerConfig[],
  root: string,
): SeparationProblem[] => {
  const problems: SeparationProblem[] = []
  const shipped = new Set<string>()
  const workerOf = (path: string): string =>
    configs.find((config) => config.path === path)?.name || SEPARATION_NO_WORKER
  const add = (worker: string, file: string, detail: string): void => {
    problems.push({ worker, rule: SEPARATION_RULE_NAMES.SCRIPT, file, detail, chain: '' })
  }
  for (const manifest of files.filter((path) => basename(path) === SEPARATION_MANIFEST && isFile(path))) {
    const parsed = readJson(manifest)
    const file = idOf(manifest, root)
    if (parsed.problem !== null) add(SEPARATION_NO_WORKER, file, SEPARATION_MESSAGES.SCRIPT_UNPARSED)
    for (const [name, script] of Object.entries(recordOf(recordOf(parsed.value)[SEPARATION_SCRIPTS_KEY]))) {
      for (const command of typeof script === 'string' ? scriptCommands(script) : []) {
        const named = namedConfigs(command, dirname(manifest))
        const label = `${file} "${name}"`
        for (const path of named) {
          if (configs.some((config) => config.path === path)) continue
          add(SEPARATION_NO_WORKER, label, `${SEPARATION_MESSAGES.SCRIPT_CONFIG} (${idOf(path, root)})`)
        }
        if (!command.ships) continue
        if (command.extras.length > 0) {
          const extras = command.extras.join(' ')
          for (const path of named) add(workerOf(path), label, `${SEPARATION_MESSAGES.SCRIPT_FLAG} (${extras})`)
        } else for (const path of named) shipped.add(path)
      }
    }
  }
  for (const config of configs) {
    if (config.main === null || shipped.has(config.path)) continue
    add(config.name || SEPARATION_NO_WORKER, config.file, SEPARATION_MESSAGES.SCRIPT_NONE)
  }
  return problems
}

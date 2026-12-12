import { spawnSync } from 'node:child_process'
import type { Dirent } from 'node:fs'
import { existsSync, readdirSync } from 'node:fs'
import { basename, dirname, extname, isAbsolute, join, posix, resolve } from 'node:path'

import {
  SEPARATION_CODE_EXTENSIONS,
  SEPARATION_CONFIG_FILE,
  SEPARATION_ENCODING,
  SEPARATION_ENV_KEY,
  SEPARATION_ENV_UNREAD_KEYS,
  SEPARATION_EXPECTED_LIST,
  SEPARATION_GIT,
  SEPARATION_GIT_BUFFER,
  SEPARATION_GIT_ENV_PREFIX,
  SEPARATION_GIT_FOLDER,
  SEPARATION_GIT_LIST,
  SEPARATION_GIT_SEPARATOR,
  SEPARATION_HIDDEN_PREFIX,
  SEPARATION_MESSAGES,
  SEPARATION_NO_WORKER,
  SEPARATION_NODE_MODULES,
  SEPARATION_REASONS,
  SEPARATION_RELATIVE_IMPORT,
  SEPARATION_REPOSITORY,
  SEPARATION_RULE_NAMES,
  SEPARATION_TOML_EXTENSION,
  SEPARATION_UNREAD_KEYS,
} from '@/worker-separation/constants'
import { idOf, isFile, isFolder, readJson, readToml, realOf, recordOf } from '@/worker-separation/files'
import { resolveFile } from '@/worker-separation/packages'
import type {
  SeparationEntry,
  SeparationProblem,
  SeparationRuleSet,
  SeparationWorkerConfig,
} from '@/worker-separation/types'

export const filesFromGit = (root: string): string[] | null => {
  if (!existsSync(join(root, SEPARATION_GIT_FOLDER))) return null
  const env = { ...process.env }
  for (const name of Object.keys(env)) {
    if (name.startsWith(SEPARATION_GIT_ENV_PREFIX)) delete env[name]
  }
  const listed = spawnSync(SEPARATION_GIT, SEPARATION_GIT_LIST, {
    cwd: root,
    env,
    encoding: SEPARATION_ENCODING,
    maxBuffer: SEPARATION_GIT_BUFFER,
  })
  if (listed.error !== undefined || listed.status !== 0) return null
  return listed.stdout
    .split(SEPARATION_GIT_SEPARATOR)
    .filter((path) => path !== '' && !path.split(posix.sep).includes(SEPARATION_NODE_MODULES))
    .map((path) => join(root, path))
}

const holdsFiles = (entry: Dirent, path: string): boolean =>
  entry.isDirectory() || (entry.isSymbolicLink() && isFolder(path))

const isSkipped = (name: string): boolean =>
  name === SEPARATION_NODE_MODULES || name.startsWith(SEPARATION_HIDDEN_PREFIX)

const filesIn = (folder: string, seen: Set<string>): string[] => {
  const real = realOf(folder)
  if (seen.has(real)) return []
  seen.add(real)
  return readdirSync(folder, { withFileTypes: true })
    .sort((one, other) => one.name.localeCompare(other.name))
    .flatMap((entry) => {
      const path = join(folder, entry.name)
      if (holdsFiles(entry, path)) return isSkipped(entry.name) ? [] : filesIn(path, seen)
      return [path]
    })
}

export const filesFromWalk = (root: string): string[] => filesIn(root, new Set())

export const repositoryFiles = (root: string): string[] => filesFromGit(root) ?? filesFromWalk(root)

export const findWorkerConfigs = (files: string[]): string[] =>
  files.filter((path) => SEPARATION_CONFIG_FILE.test(basename(path)) && isFile(path)).sort()

const aliasOf = (value: unknown): Record<string, string> => {
  const alias: Record<string, string> = {}
  for (const [name, target] of Object.entries(recordOf(value))) {
    if (typeof target === 'string') alias[name] = target
  }
  return alias
}

const envProblems = (raw: Record<string, unknown>): string[] =>
  Object.entries(recordOf(raw[SEPARATION_ENV_KEY])).flatMap(([name, section]) =>
    SEPARATION_ENV_UNREAD_KEYS.filter((key) => Object.hasOwn(recordOf(section), key)).map(
      (key) => `${SEPARATION_MESSAGES.ENV_SECTION} ("${SEPARATION_ENV_KEY}.${name}.${key}")`,
    ),
  )

export const readWorkerConfig = (path: string, root: string): SeparationWorkerConfig => {
  const parsed = extname(path) === SEPARATION_TOML_EXTENSION ? readToml(path) : readJson(path)
  const raw = recordOf(parsed.value)
  const unread = [
    ...SEPARATION_UNREAD_KEYS.filter((entry) => Object.hasOwn(raw, entry.key)).map(
      (entry) => `the config ${entry.why} ("${entry.key}")`,
    ),
    ...envProblems(raw),
  ]
  return {
    file: idOf(path, root),
    path,
    folder: dirname(path),
    name: typeof raw.name === 'string' ? raw.name : '',
    main: typeof raw.main === 'string' ? raw.main : null,
    alias: aliasOf(raw.alias),
    assets: raw.assets !== undefined,
    compatibilityDate: typeof raw.compatibility_date === 'string' ? raw.compatibility_date : null,
    compatibilityFlags: Array.isArray(raw.compatibility_flags)
      ? raw.compatibility_flags.filter((flag): flag is string => typeof flag === 'string')
      : [],
    unread: parsed.problem === null ? unread : [SEPARATION_MESSAGES.UNPARSED, ...unread],
  }
}

const isPath = (target: string): boolean =>
  SEPARATION_RELATIVE_IMPORT.test(target) || isAbsolute(target)

export const workerEntries = (config: SeparationWorkerConfig): SeparationEntry[] => {
  const main = config.main === null ? null : resolve(config.folder, config.main)
  if (main === null || !isFile(main) || !SEPARATION_CODE_EXTENSIONS.includes(extname(main))) return []
  const entries: SeparationEntry[] = [{ file: realOf(main), from: null }]
  for (const [name, target] of Object.entries(config.alias)) {
    const file = isPath(target) ? resolveFile(resolve(config.folder, target)) : null
    if (file !== null) {
      entries.push({ file, from: `${SEPARATION_MESSAGES.ALIAS_ROOT} "${name}" of ${config.file}` })
    }
  }
  return entries
}

const detailsOf = (
  config: SeparationWorkerConfig,
  configs: SeparationWorkerConfig[],
  rules: SeparationRuleSet,
): string[] => {
  const details = [...config.unread]
  if (config.name === '') details.push(SEPARATION_MESSAGES.NO_NAME)
  else if (configs.some((other) => other !== config && other.name === config.name)) {
    details.push(SEPARATION_MESSAGES.SAME_NAME)
  }
  if (config.name !== '' && !rules.expected.includes(config.name)) {
    details.push(SEPARATION_MESSAGES.UNEXPECTED)
  }
  if (config.main === null) details.push(SEPARATION_MESSAGES.NO_MAIN)
  else if (workerEntries(config).length === 0) {
    details.push(`${SEPARATION_MESSAGES.MAIN_UNREAD} (${config.main})`)
  }
  for (const [name, target] of Object.entries(config.alias)) {
    if (isPath(target) && resolveFile(resolve(config.folder, target)) === null) {
      details.push(`${SEPARATION_REASONS.ALIAS_MISSING} (${name})`)
    }
  }
  return details
}

export const configProblems = (
  configs: SeparationWorkerConfig[],
  rules: SeparationRuleSet,
): SeparationProblem[] => {
  const problem = (worker: string, file: string, detail: string): SeparationProblem => ({
    worker: worker || SEPARATION_NO_WORKER,
    rule: SEPARATION_RULE_NAMES.CONFIG,
    file,
    detail,
    chain: '',
  })
  const missing = rules.expected.filter((name) => !configs.some((config) => config.name === name))
  return [
    ...(configs.length === 0 ? [problem('', SEPARATION_REPOSITORY, SEPARATION_MESSAGES.NO_CONFIGS)] : []),
    ...missing.map((name) => problem(name, SEPARATION_EXPECTED_LIST, SEPARATION_MESSAGES.EXPECTED_MISSING)),
    ...configs.flatMap((config) =>
      detailsOf(config, configs, rules).map((detail) => problem(config.name, config.file, detail)),
    ),
  ]
}

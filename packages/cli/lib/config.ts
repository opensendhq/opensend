import {
  CLI_BIN,
  CLI_CONFIG_FOLDER,
  CLI_CONFIG_HOME_ENV,
  CLI_CONFIG_LOCK_SUFFIX,
  CLI_CONFIG_MODE,
  CLI_CONFIG_NAME,
  CLI_EXISTS_CODE,
  CLI_EXITS,
  CLI_FOLDER_MODE,
  CLI_INDENT,
  CLI_LOCK_RETRY_MS,
  CLI_LOCK_STALE_MS,
  CLI_LOCK_WAIT_MS,
} from '#cli/constants/cli'
import { CLI_CONFIG_BUSY, cliUnreadableConfig } from '#cli/constants/cli-copy'
import { CliError } from '#cli/lib/failure'
import { isRecord } from '#cli/lib/values'
import type { CliConfig, CliIo, CliProfile } from '#cli/types/interfaces/cli'
import type { CliConfigChange } from '#cli/types/types/cli'
import { randomUUID } from 'node:crypto'
import { chmod, mkdir, open, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { dirname, isAbsolute, join } from 'node:path'

export const configPathOf = (io: CliIo): string => {
  const given = io.env[CLI_CONFIG_HOME_ENV]
  const base = given && isAbsolute(given) ? given : join(io.home, CLI_CONFIG_FOLDER)
  return join(base, CLI_BIN, CLI_CONFIG_NAME)
}

const emptyConfig = (): CliConfig => ({ profiles: {} })

const profileOf = (saved: unknown): CliProfile | null => {
  if (!isRecord(saved) || typeof saved.apiKey !== 'string') return null
  return {
    apiKey: saved.apiKey,
    ...(typeof saved.baseUrl === 'string' ? { baseUrl: saved.baseUrl } : {}),
    ...(typeof saved.workspace === 'string' ? { workspace: saved.workspace } : {}),
  }
}

export const profileNamed = (config: CliConfig, name: string): CliProfile | undefined =>
  Object.hasOwn(config.profiles, name) ? config.profiles[name] : undefined

export const readConfig = async (io: CliIo): Promise<CliConfig> => {
  const path = configPathOf(io)
  let text: string
  try {
    text = await readFile(path, 'utf8')
  } catch {
    return emptyConfig()
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    throw new CliError(cliUnreadableConfig(path), CLI_EXITS.FAILED)
  }
  if (!isRecord(parsed) || !isRecord(parsed.profiles)) {
    throw new CliError(cliUnreadableConfig(path), CLI_EXITS.FAILED)
  }
  const profiles: Record<string, CliProfile> = {}
  for (const [name, saved] of Object.entries(parsed.profiles)) {
    const profile = profileOf(saved)
    if (profile) {
      Object.defineProperty(profiles, name, {
        value: profile,
        enumerable: true,
        writable: true,
        configurable: true,
      })
    }
  }
  const active = typeof parsed.active === 'string' ? parsed.active : undefined
  return {
    ...(active !== undefined && Object.hasOwn(profiles, active) ? { active } : {}),
    profiles,
  }
}

const written = async (path: string, config: CliConfig): Promise<void> => {
  const passing = `${path}.${randomUUID()}`
  await writeFile(passing, `${JSON.stringify(config, null, CLI_INDENT)}\n`, {
    mode: CLI_CONFIG_MODE,
  })
  await rename(passing, path)
  await chmod(path, CLI_CONFIG_MODE)
}

const isExists = (cause: unknown): boolean =>
  isRecord(cause) && cause.code === CLI_EXISTS_CODE

const locked = async (lock: string): Promise<void> => {
  const started = Date.now()
  for (;;) {
    try {
      await (await open(lock, 'wx', CLI_CONFIG_MODE)).close()
      return
    } catch (cause) {
      if (!isExists(cause)) throw cause
      const held = await stat(lock).catch(() => null)
      if (held && Date.now() - held.mtimeMs > CLI_LOCK_STALE_MS) {
        await rm(lock, { force: true })
        continue
      }
      if (Date.now() - started > CLI_LOCK_WAIT_MS) throw new CliError(CLI_CONFIG_BUSY, CLI_EXITS.FAILED)
      await new Promise((resolve) => setTimeout(resolve, CLI_LOCK_RETRY_MS))
    }
  }
}

export const updateConfig = async (
  io: CliIo,
  change: CliConfigChange | null,
): Promise<string> => {
  const path = configPathOf(io)
  await mkdir(dirname(path), { recursive: true, mode: CLI_FOLDER_MODE })
  const lock = `${path}${CLI_CONFIG_LOCK_SUFFIX}`
  await locked(lock)
  try {
    const next = change ? change(await readConfig(io)) : null
    if (next === null) await rm(path, { force: true })
    else await written(path, next)
    return path
  } finally {
    await rm(lock, { force: true })
  }
}

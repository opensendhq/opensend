import { randomBytes } from 'node:crypto'
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  SERVER_DEFAULT_HOST,
  SERVER_ENGINE_DIR,
  SERVER_ENGINE_ENV,
  SERVER_ENGINE_PACKAGE,
  SERVER_ENGINE_PORT,
  SERVER_ENGINE_SECRET_BYTES,
  SERVER_ENGINE_SECRET_FILE,
  SERVER_PRIVATE_DIR_MODE,
  SERVER_PRIVATE_FILE_MODE,
} from '#server/constants/server'
import type { EngineModule, ServerSettings } from '#server/types/interfaces/server'

export const loadEngine = async (): Promise<EngineModule | null> => {
  try {
    const loaded = (await import(SERVER_ENGINE_PACKAGE)) as Partial<EngineModule>
    return typeof loaded.runEngine === 'function' ? { runEngine: loaded.runEngine } : null
  } catch {
    return null
  }
}

const secretIn = (folder: string): string => {
  const file = join(folder, SERVER_ENGINE_SECRET_FILE)
  if (existsSync(file)) return readFileSync(file, 'utf8').trim()
  const made = randomBytes(SERVER_ENGINE_SECRET_BYTES).toString('hex')
  writeFileSync(file, `${made}\n`, { mode: SERVER_PRIVATE_FILE_MODE })
  chmodSync(file, SERVER_PRIVATE_FILE_MODE)
  return made
}

export const engineEnvOf = (settings: ServerSettings): Record<string, string> => {
  const folder = join(settings.dataDir, SERVER_ENGINE_DIR)
  mkdirSync(folder, { recursive: true, mode: SERVER_PRIVATE_DIR_MODE })
  const given = settings.engineEnv
  return {
    [SERVER_ENGINE_ENV.HTTP_HOST]: SERVER_DEFAULT_HOST,
    [SERVER_ENGINE_ENV.HTTP_PORT]: SERVER_ENGINE_PORT,
    [SERVER_ENGINE_ENV.HOSTNAME]: new URL(settings.url).hostname,
    [SERVER_ENGINE_ENV.API_URL]: settings.url,
    ...given,
    [SERVER_ENGINE_ENV.DATA_DIR]: folder,
    [SERVER_ENGINE_ENV.SECRET]: given[SERVER_ENGINE_ENV.SECRET] ?? secretIn(folder),
  }
}

import {
  OPENSEND_BIN,
  OPENSEND_CONFIG_FOLDER,
  OPENSEND_CONFIG_HOME_ENV,
  OPENSEND_CONFIG_MODE,
  OPENSEND_CONFIG_NAME,
  OPENSEND_FOLDER_MODE,
  OPENSEND_INDENT,
} from '#opensend/constants/cli'
import type { OpenSendCliConfig, OpenSendCliIo } from '#opensend/types/interfaces/cli'
import { chmod, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

export const configPathOf = (io: OpenSendCliIo): string =>
  join(
    io.env[OPENSEND_CONFIG_HOME_ENV] || join(io.home, OPENSEND_CONFIG_FOLDER),
    OPENSEND_BIN,
    OPENSEND_CONFIG_NAME,
  )

export const readConfig = async (io: OpenSendCliIo): Promise<OpenSendCliConfig> => {
  try {
    const parsed: unknown = JSON.parse(await readFile(configPathOf(io), 'utf8'))
    return typeof parsed === 'object' && parsed !== null ? (parsed as OpenSendCliConfig) : {}
  } catch {
    return {}
  }
}

export const writeConfig = async (io: OpenSendCliIo, config: OpenSendCliConfig): Promise<string> => {
  const path = configPathOf(io)
  await mkdir(dirname(path), { recursive: true, mode: OPENSEND_FOLDER_MODE })
  await writeFile(path, `${JSON.stringify(config, null, OPENSEND_INDENT)}\n`, {
    mode: OPENSEND_CONFIG_MODE,
  })
  await chmod(path, OPENSEND_CONFIG_MODE)
  return path
}

export const removeConfig = async (io: OpenSendCliIo): Promise<void> => {
  await rm(configPathOf(io), { force: true })
}

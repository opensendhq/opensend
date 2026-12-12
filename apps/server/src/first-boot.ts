import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { SERVER_PATHS } from '#server/constants/server-paths'
import { SERVER_SETUP_RUN_MODE } from '#server/constants/server-setup'
import { firstBootScript } from '#server/lib/first-boot'

const firstBootOf = (installerPath: string, firstBootPath: string): void => {
  const installer = readFileSync(join(import.meta.dir, installerPath), 'utf8')
  writeFileSync(join(import.meta.dir, firstBootPath), firstBootScript(installer), {
    mode: SERVER_SETUP_RUN_MODE,
  })
}

firstBootOf(SERVER_PATHS.INSTALLER, SERVER_PATHS.FIRST_BOOT)
firstBootOf(SERVER_PATHS.DOCKER_INSTALLER, SERVER_PATHS.DOCKER_FIRST_BOOT)

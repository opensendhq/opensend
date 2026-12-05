import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { SERVER_PATHS } from '#server/constants/server-paths'
import { SERVER_SETUP_RUN_MODE } from '#server/constants/server-setup'
import { firstBootScript } from '#server/lib/first-boot'

const installer = readFileSync(join(import.meta.dir, SERVER_PATHS.INSTALLER), 'utf8')

writeFileSync(join(import.meta.dir, SERVER_PATHS.FIRST_BOOT), firstBootScript(installer), {
  mode: SERVER_SETUP_RUN_MODE,
})

import {
  CHATGPT_PLUGIN_FILES,
  CHATGPT_PLUGIN_FOLDER,
  CHATGPT_PLUGIN_REASONS,
  CHATGPT_PLUGIN_USAGE,
  CHATGPT_PLUGIN_ZIP,
  CHATGPT_PLUGIN_ZIP_COMMAND,
} from '#api/constants/chatgpt-plugin'
import { chatgptReasons } from '#api/lib/dashboard/chatgpt-reasons'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const [target] = process.argv.slice(2)
if (!target) {
  console.error(CHATGPT_PLUGIN_USAGE)
  process.exit(1)
}

const folder = resolve(target)
const zip = join(folder, CHATGPT_PLUGIN_ZIP)
mkdirSync(folder, { recursive: true })
rmSync(zip, { force: true })

const zipped = Bun.spawnSync([...CHATGPT_PLUGIN_ZIP_COMMAND, zip, ...CHATGPT_PLUGIN_FILES], {
  cwd: resolve(import.meta.dir, CHATGPT_PLUGIN_FOLDER),
  stdout: 'inherit',
  stderr: 'inherit',
})
if (zipped.exitCode !== 0) process.exit(1)

writeFileSync(join(folder, CHATGPT_PLUGIN_REASONS), chatgptReasons())
console.log(`chatgpt: ${CHATGPT_PLUGIN_ZIP} and ${CHATGPT_PLUGIN_REASONS} are in ${folder}.`)

import { DASHBOARD_SYSTEM_MAIL_PREVIEW_DIR } from '#api/constants/dashboard-system-mail'
import { systemMailPreviews } from '#api/lib/dashboard/system-mail'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const folder = resolve(here, DASHBOARD_SYSTEM_MAIL_PREVIEW_DIR)
const previews = await systemMailPreviews()

mkdirSync(folder, { recursive: true })
for (const preview of previews) writeFileSync(join(folder, preview.file), preview.html)

console.log(`system mail: ${previews.map((preview) => preview.file).join(', ')} written`)

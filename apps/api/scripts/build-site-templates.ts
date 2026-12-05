import {
  DASHBOARD_SITE_TEMPLATES_FILE,
  DASHBOARD_SITE_TEMPLATES_PREVIEW_DIR,
  DASHBOARD_SITE_TEMPLATES_PREVIEW_SUFFIX,
} from '#api/constants/dashboard-site-templates'
import {
  siteTemplatePreviews,
  siteTemplates,
  siteTemplatesFile,
} from '#api/lib/dashboard/site-templates'
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const constants = resolve(here, '../../../packages/app/constants')
const folder = resolve(here, '../../dashboard/public', DASHBOARD_SITE_TEMPLATES_PREVIEW_DIR)

const templates = await siteTemplates()
const previews = await siteTemplatePreviews()

writeFileSync(resolve(constants, DASHBOARD_SITE_TEMPLATES_FILE), siteTemplatesFile(templates))

const written = previews.map((preview) => {
  const file = join(folder, preview.id, `${preview.style}${DASHBOARD_SITE_TEMPLATES_PREVIEW_SUFFIX}`)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, preview.html)
  return file
})

const held = existsSync(folder) ? readdirSync(folder) : []
const gone = held.filter((name) => !templates.items.some((item) => item.id === name))
for (const name of gone) rmSync(join(folder, name), { recursive: true })

console.log(
  `templates: ${templates.items.length} written in ${templates.looks.length} looks, ${written.length} previews, ${gone.length} old folders removed`,
)

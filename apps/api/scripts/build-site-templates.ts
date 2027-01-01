import {
  DASHBOARD_SITE_TEMPLATES_CODE_DIR,
  DASHBOARD_SITE_TEMPLATES_CODE_SUFFIX,
  DASHBOARD_SITE_TEMPLATES_FILE,
  DASHBOARD_SITE_TEMPLATES_PREVIEW_DIR,
  DASHBOARD_SITE_TEMPLATES_PREVIEW_SUFFIX,
} from '#api/constants/dashboard-site-templates'
import {
  siteTemplateCodeFile,
  siteTemplateCodes,
  siteTemplatePreviews,
  siteTemplates,
  siteTemplatesFile,
} from '#api/lib/dashboard/site-templates'
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const constants = resolve(here, '../../../packages/app/constants')
const site = resolve(here, '../../web/public')
const previewFolder = join(site, DASHBOARD_SITE_TEMPLATES_PREVIEW_DIR)
const codeFolder = join(site, DASHBOARD_SITE_TEMPLATES_CODE_DIR)

const templates = await siteTemplates()
const previews = await siteTemplatePreviews()
const codes = await siteTemplateCodes()

const write = (file: string, content: string): void => {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
}

const removeGone = (folder: string): number => {
  const held = existsSync(folder) ? readdirSync(folder) : []
  const gone = held.filter((name) => !templates.items.some((item) => item.id === name))
  for (const name of gone) rmSync(join(folder, name), { recursive: true })
  return gone.length
}

writeFileSync(resolve(constants, DASHBOARD_SITE_TEMPLATES_FILE), siteTemplatesFile(templates))

for (const { id, style, html } of previews) {
  write(join(previewFolder, id, `${style}${DASHBOARD_SITE_TEMPLATES_PREVIEW_SUFFIX}`), html)
}

for (const code of codes) {
  write(
    join(codeFolder, code.id, `${code.style}${DASHBOARD_SITE_TEMPLATES_CODE_SUFFIX}`),
    siteTemplateCodeFile(code),
  )
}

const removed = removeGone(previewFolder) + removeGone(codeFolder)

console.log(
  `templates: ${templates.items.length} written in ${templates.looks.length} looks, ${previews.length} previews, ${codes.length} files of code, ${removed} old folders removed`,
)

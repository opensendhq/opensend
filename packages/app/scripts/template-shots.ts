import {
  BLOG_COVERS_ENCODING,
  BLOG_COVERS_MEDIA,
  BLOG_COVERS_POLL_MS,
  TEMPLATE_SHOTS_CARD_QUALITY,
  TEMPLATE_SHOTS_CARD_TYPE,
  TEMPLATE_SHOTS_DRAWN_HEAD,
  TEMPLATE_SHOTS_READY,
  TEMPLATE_SHOTS_SETTLE_MS,
  TEMPLATE_SHOTS_THUMB_QUALITY,
  TEMPLATE_SHOTS_THUMB_TYPE,
  TEMPLATE_SHOTS_WAIT_MS,
} from '@/constants/scripts'
import { SYSTEM_PATHS } from '@/constants/system-paths'
import { TEMPLATE_SHOTS_DRAWN } from '@/constants/template-shots.generated'
import {
  TEMPLATE_CARD_HEIGHT,
  TEMPLATE_CARD_WIDTH,
  TEMPLATE_THUMB_HEIGHT,
  TEMPLATE_THUMB_WIDTH,
} from '@/constants/templates'
import { openHeadlessBrowser } from '@/lib/headless-browser'
import { templateShotDigest } from '@/lib/template-shots'
import {
  siteTemplates,
  templateCardPath,
  templatePreviewPath,
  templateThumbPath,
} from '@/lib/templates'
import type { HeadlessBrowser, HeadlessBrowserValue } from '@/types/interfaces/scripts'
import type { DashboardSiteTemplate } from '@repo/api/types/interfaces/dashboard-site-templates'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const appDir = process.cwd()
const publicFile = (path: string): string => join(appDir, SYSTEM_PATHS.PUBLIC_DIR, path)
const asked = process.argv.slice(2)
const templates = siteTemplates()

const previewOf = (template: DashboardSiteTemplate): string => {
  const preview = publicFile(templatePreviewPath(template, template.style))
  if (!existsSync(preview)) {
    throw new Error(`${preview} is missing. Run bun run site:templates in apps/api first.`)
  }
  return preview
}

const digests = Object.fromEntries(
  templates.map((template) => [
    template.id,
    templateShotDigest(readFileSync(previewOf(template), 'utf8')),
  ]),
)

const outdated = (template: DashboardSiteTemplate): boolean =>
  TEMPLATE_SHOTS_DRAWN[template.id] !== digests[template.id] ||
  [templateThumbPath(template), templateCardPath(template)].some(
    (path) => !existsSync(publicFile(path)),
  )

const shot = async (
  browser: HeadlessBrowser,
  width: number,
  height: number,
  format: string,
  quality: number,
  file: string,
): Promise<void> => {
  await browser.send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await Bun.sleep(TEMPLATE_SHOTS_SETTLE_MS)
  const taken = await browser.send('Page.captureScreenshot', { format, quality })
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, Buffer.from(String(taken.data), BLOG_COVERS_ENCODING))
}

const loaded = async (browser: HeadlessBrowser): Promise<void> => {
  const begun = Date.now()
  while (Date.now() - begun < TEMPLATE_SHOTS_WAIT_MS) {
    const reply = await browser.send('Runtime.evaluate', {
      expression: TEMPLATE_SHOTS_READY,
      returnByValue: true,
    })
    if ((reply.result as HeadlessBrowserValue | undefined)?.value === true) return
    await Bun.sleep(BLOG_COVERS_POLL_MS)
  }
}

const draw = async (chosen: DashboardSiteTemplate[]): Promise<void> => {
  if (chosen.length === 0) return
  const browser = await openHeadlessBrowser()

  try {
    await browser.send('Page.enable')
    await browser.send('Emulation.setEmulatedMedia', { features: BLOG_COVERS_MEDIA })
    for (const template of chosen) {
      await browser.send('Page.navigate', { url: pathToFileURL(previewOf(template)).href })
      await loaded(browser)
      await shot(
        browser,
        TEMPLATE_THUMB_WIDTH,
        TEMPLATE_THUMB_HEIGHT,
        TEMPLATE_SHOTS_THUMB_TYPE,
        TEMPLATE_SHOTS_THUMB_QUALITY,
        publicFile(templateThumbPath(template)),
      )
      await shot(
        browser,
        TEMPLATE_CARD_WIDTH,
        TEMPLATE_CARD_HEIGHT,
        TEMPLATE_SHOTS_CARD_TYPE,
        TEMPLATE_SHOTS_CARD_QUALITY,
        publicFile(templateCardPath(template)),
      )
    }
  } finally {
    browser.close()
  }
}

const unknown = asked.filter((id) => !templates.some((template) => template.id === id))
if (unknown.length > 0) throw new Error(`There is no template called ${unknown.join(', ')}.`)

const chosen = templates.filter((template) =>
  asked.length > 0 ? asked.includes(template.id) : outdated(template),
)
await draw(chosen)

const drawn = Object.fromEntries(
  templates.flatMap((template) => {
    const digest = chosen.includes(template)
      ? digests[template.id]
      : TEMPLATE_SHOTS_DRAWN[template.id]
    return digest === undefined ? [] : [[template.id, digest]]
  }),
)
writeFileSync(
  join(appDir, SYSTEM_PATHS.TEMPLATE_SHOTS_FILE),
  `${TEMPLATE_SHOTS_DRAWN_HEAD}${JSON.stringify(drawn, null, 2)}\n`,
)

console.log(
  `template pictures: ${chosen.length} of ${templates.length} templates drawn, a thumbnail and a share card each${chosen.length > 0 ? `: ${chosen.map(({ id }) => id).join(', ')}` : ''}`,
)

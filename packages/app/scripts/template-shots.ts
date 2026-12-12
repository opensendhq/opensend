import {
  BLOG_COVERS_ENCODING,
  BLOG_COVERS_MEDIA,
  BLOG_COVERS_POLL_MS,
  TEMPLATE_SHOTS_CARD_QUALITY,
  TEMPLATE_SHOTS_CARD_TYPE,
  TEMPLATE_SHOTS_READY,
  TEMPLATE_SHOTS_SETTLE_MS,
  TEMPLATE_SHOTS_THUMB_QUALITY,
  TEMPLATE_SHOTS_THUMB_TYPE,
  TEMPLATE_SHOTS_WAIT_MS,
} from '@/constants/scripts'
import { SYSTEM_PATHS } from '@/constants/system-paths'
import {
  TEMPLATE_CARD_HEIGHT,
  TEMPLATE_CARD_WIDTH,
  TEMPLATE_THUMB_HEIGHT,
  TEMPLATE_THUMB_WIDTH,
} from '@/constants/templates'
import { openHeadlessBrowser } from '@/lib/headless-browser'
import {
  siteTemplates,
  templateCardPath,
  templatePreviewPath,
  templateThumbPath,
} from '@/lib/templates'
import type { HeadlessBrowser, HeadlessBrowserValue } from '@/types/interfaces/scripts'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const appDir = process.cwd()
const publicFile = (path: string): string => join(appDir, SYSTEM_PATHS.PUBLIC_DIR, path)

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

const drawAll = async (): Promise<number> => {
  const browser = await openHeadlessBrowser()
  const templates = siteTemplates()

  try {
    await browser.send('Page.enable')
    await browser.send('Emulation.setEmulatedMedia', { features: BLOG_COVERS_MEDIA })
    for (const template of templates) {
      const preview = publicFile(templatePreviewPath(template, template.style))
      if (!existsSync(preview)) throw new Error(`${preview} is missing. Run bun run site:templates in apps/api first.`)

      await browser.send('Page.navigate', { url: pathToFileURL(preview).href })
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

  return templates.length
}

console.log(`template pictures: ${await drawAll()} templates, a thumbnail and a share card each`)

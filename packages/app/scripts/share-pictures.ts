import { BLOG_COVER_HEIGHT, BLOG_COVER_WIDTH } from '@/constants/blog'
import { DRAWING_SHEET_PATHS } from '@/constants/drawing-sheet-paths'
import {
  BLOG_COVERS_ENCODING,
  BLOG_COVERS_FILE_SUFFIX,
  BLOG_COVERS_FILE_TYPE,
  BLOG_COVERS_LOCAL_ORIGIN,
  BLOG_COVERS_MEDIA,
  BLOG_COVERS_ORIGIN_FLAG,
  BLOG_COVERS_POLL_MS,
  BLOG_COVERS_PORT_ENV,
  BLOG_COVERS_SETTLE_MS,
  BLOG_COVERS_VIEW,
  BLOG_COVERS_WAIT_MS,
  SHARE_PICTURES_BOXES,
  SHARE_PICTURES_COMMAND,
  SHARE_PICTURES_READY,
} from '@/constants/scripts'
import { SYSTEM_PATHS } from '@/constants/system-paths'
import { openHeadlessBrowser, pageValue, pageWalked, steadyShot } from '@/lib/headless-browser'
import type { BlogCoverBox, HeadlessBrowser } from '@/types/interfaces/scripts'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const appDir = process.cwd()
const given = process.argv.find((argument) => argument.startsWith(BLOG_COVERS_ORIGIN_FLAG))
const port = process.env[BLOG_COVERS_PORT_ENV]
const origin = given
  ? given.slice(BLOG_COVERS_ORIGIN_FLAG.length)
  : port
    ? `${BLOG_COVERS_LOCAL_ORIGIN}${port}`
    : ''

if (!origin) {
  console.error(
    `No address to draw from. Run ${SHARE_PICTURES_COMMAND} in apps/web, or pass ${BLOG_COVERS_ORIGIN_FLAG}<address of the running local app>.`,
  )
  process.exit(1)
}

const sheet = `${origin}${DRAWING_SHEET_PATHS.SHARE_PICTURES}`
const publicFile = (path: string): string => join(appDir, SYSTEM_PATHS.PUBLIC_DIR, path)

const boxesOf = async (browser: HeadlessBrowser): Promise<BlogCoverBox[]> => {
  await browser.send('Emulation.setDeviceMetricsOverride', {
    ...BLOG_COVERS_VIEW,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await browser.send('Page.navigate', { url: sheet })
  const begun = Date.now()
  let shown = 0

  while (Date.now() - begun < BLOG_COVERS_WAIT_MS) {
    shown = Number(await pageValue(browser, SHARE_PICTURES_READY).catch(() => 0))
    if (shown > 0) break
    await Bun.sleep(BLOG_COVERS_POLL_MS)
  }

  if (shown === 0) {
    throw new Error(
      `${sheet} shows no pictures. Is the local app running there? Start it with bun run dev:design-system.`,
    )
  }

  await pageWalked(browser)
  await Bun.sleep(BLOG_COVERS_SETTLE_MS)
  return JSON.parse(String(await pageValue(browser, SHARE_PICTURES_BOXES)))
}

const drawAll = async (): Promise<string[]> => {
  const browser = await openHeadlessBrowser()

  try {
    await browser.send('Page.enable')
    await browser.send('Emulation.setEmulatedMedia', { features: BLOG_COVERS_MEDIA })
    const files: string[] = []

    for (const box of await boxesOf(browser)) {
      const shot = await steadyShot(browser, {
        format: BLOG_COVERS_FILE_TYPE,
        captureBeyondViewport: true,
        clip: { x: box.x, y: box.y, width: BLOG_COVER_WIDTH, height: BLOG_COVER_HEIGHT, scale: 1 },
      })
      const file = publicFile(fillPath(APP_PATHS.SHARE_PICTURE, { card: box.slug }))

      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, Buffer.from(shot, BLOG_COVERS_ENCODING))
      files.push(file)
    }

    return files
  } finally {
    browser.close()
  }
}

const written = await drawAll()
const folder = publicFile(SYSTEM_PATHS.SHARE_DIR)
const stale = (existsSync(folder) ? readdirSync(folder) : [])
  .filter((name) => name.endsWith(BLOG_COVERS_FILE_SUFFIX))
  .map((name) => join(folder, name))
  .filter((file) => !written.includes(file))

for (const file of stale) rmSync(file)

console.log(
  `share pictures: ${written.length} files written, ${stale.length} old files removed`,
)

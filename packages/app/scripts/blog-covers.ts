import { BLOG_COVER_HEIGHT, BLOG_COVER_LARGE_SCALE, BLOG_COVER_WIDTH } from '@/constants/blog'
import { BLOG_POSTS } from '@/constants/blog-posts'
import { DRAWING_SHEET_PATHS } from '@/constants/drawing-sheet-paths'
import {
  BLOG_COVERS_BOXES,
  BLOG_COVERS_COMMAND,
  BLOG_COVERS_ENCODING,
  BLOG_COVERS_FILE_SUFFIX,
  BLOG_COVERS_FILE_TYPE,
  BLOG_COVERS_LOCAL_ORIGIN,
  BLOG_COVERS_MEDIA,
  BLOG_COVERS_ORIGIN_FLAG,
  BLOG_COVERS_POLL_MS,
  BLOG_COVERS_PORT_ENV,
  BLOG_COVERS_READY,
  BLOG_COVERS_SETTLE_MS,
  BLOG_COVERS_VIEW,
  BLOG_COVERS_WAIT_MS,
} from '@/constants/scripts'
import { SYSTEM_PATHS } from '@/constants/system-paths'
import { blogCoverLargePath, blogCoverPath } from '@/lib/blog'
import { openHeadlessBrowser, pageValue, pageWalked, steadyShot } from '@/lib/headless-browser'
import type { BlogPost } from '@/types/interfaces/blog'
import type { BlogCoverBox, HeadlessBrowser } from '@/types/interfaces/scripts'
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
    `No address to draw from. Run ${BLOG_COVERS_COMMAND} in apps/web, or pass ${BLOG_COVERS_ORIGIN_FLAG}<address of the running local app>.`,
  )
  process.exit(1)
}

const posts = BLOG_POSTS
const sheet = `${origin}${DRAWING_SHEET_PATHS.BLOG_COVERS}`
const publicFile = (path: string): string => join(appDir, SYSTEM_PATHS.PUBLIC_DIR, path)

const boxesAt = async (browser: HeadlessBrowser, scale: number): Promise<BlogCoverBox[]> => {
  await browser.send('Emulation.setDeviceMetricsOverride', {
    ...BLOG_COVERS_VIEW,
    deviceScaleFactor: scale,
    mobile: false,
  })
  await browser.send('Page.navigate', { url: sheet })
  const begun = Date.now()

  while (Date.now() - begun < BLOG_COVERS_WAIT_MS) {
    const shown = await pageValue(browser, BLOG_COVERS_READY).catch(() => 0)
    if (shown === posts.length) break
    await Bun.sleep(BLOG_COVERS_POLL_MS)
  }

  await pageWalked(browser)
  await Bun.sleep(BLOG_COVERS_SETTLE_MS)
  const boxes: BlogCoverBox[] = JSON.parse(String(await pageValue(browser, BLOG_COVERS_BOXES)))

  if (boxes.length !== posts.length) {
    throw new Error(
      `${sheet} shows ${boxes.length} of ${posts.length} covers. Is the local app running there? Start it with bun run dev:design-system.`,
    )
  }

  return boxes
}

const draw = async (
  browser: HeadlessBrowser,
  scale: number,
  pathOf: (post: BlogPost) => string,
): Promise<string[]> => {
  const boxes = await boxesAt(browser, scale)
  const files: string[] = []

  for (const post of posts) {
    const box = boxes.find((entry) => entry.slug === post.slug)
    if (!box) throw new Error(`${sheet} does not show the cover of ${post.slug}`)

    const shot = await steadyShot(browser, {
      format: BLOG_COVERS_FILE_TYPE,
      captureBeyondViewport: true,
      clip: { x: box.x, y: box.y, width: BLOG_COVER_WIDTH, height: BLOG_COVER_HEIGHT, scale: 1 },
    })
    const file = publicFile(pathOf(post))

    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, Buffer.from(shot, BLOG_COVERS_ENCODING))
    files.push(file)
  }

  return files
}

const drawAll = async (): Promise<string[]> => {
  const browser = await openHeadlessBrowser()

  try {
    await browser.send('Page.enable')
    await browser.send('Emulation.setEmulatedMedia', { features: BLOG_COVERS_MEDIA })
    const plain = await draw(browser, 1, blogCoverPath)
    const large = await draw(browser, BLOG_COVER_LARGE_SCALE, blogCoverLargePath)

    return [...plain, ...large]
  } finally {
    browser.close()
  }
}

const written = await drawAll()
const stale = [SYSTEM_PATHS.BLOG_COVERS_DIR, SYSTEM_PATHS.BLOG_COVERS_LARGE_DIR].flatMap((folder) => {
  const dir = publicFile(folder)
  const names = existsSync(dir) ? readdirSync(dir) : []

  return names
    .filter((name) => name.endsWith(BLOG_COVERS_FILE_SUFFIX))
    .map((name) => join(dir, name))
    .filter((file) => !written.includes(file))
})

for (const file of stale) rmSync(file)

console.log(
  `blog covers: ${posts.length} posts, ${written.length} files written, ${stale.length} old files removed`,
)

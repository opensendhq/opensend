import { BLOG_COVER_HEIGHT, BLOG_COVER_LARGE_SCALE, BLOG_COVER_WIDTH } from '@/constants/blog'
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
import { blogCoverLargePath, blogCoverPath, blogPosts } from '@/lib/blog'
import { openHeadlessBrowser } from '@/lib/headless-browser'
import type { BlogPost } from '@/types/interfaces/blog'
import type {
  BlogCoverBox,
  HeadlessBrowser,
  HeadlessBrowserValue,
} from '@/types/interfaces/scripts'
import { APP_PATHS } from '@repo/api/constants/app-paths'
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
    `No address to draw from. Run ${BLOG_COVERS_COMMAND} in apps/dashboard, or pass ${BLOG_COVERS_ORIGIN_FLAG}<address of a running copy of the site>.`,
  )
  process.exit(1)
}

const posts = blogPosts()
const sheet = `${origin}${APP_PATHS.BLOG_COVER_SHEET}`
const publicFile = (path: string): string => join(appDir, SYSTEM_PATHS.PUBLIC_DIR, path)

const read = async (browser: HeadlessBrowser, expression: string): Promise<unknown> => {
  const reply = await browser.send('Runtime.evaluate', { expression, returnByValue: true })
  return (reply.result as HeadlessBrowserValue | undefined)?.value
}

const boxesAt = async (browser: HeadlessBrowser, scale: number): Promise<BlogCoverBox[]> => {
  await browser.send('Emulation.setDeviceMetricsOverride', {
    ...BLOG_COVERS_VIEW,
    deviceScaleFactor: scale,
    mobile: false,
  })
  await browser.send('Page.navigate', { url: sheet })
  const begun = Date.now()

  while (Date.now() - begun < BLOG_COVERS_WAIT_MS) {
    const shown = await read(browser, BLOG_COVERS_READY).catch(() => 0)
    if (shown === posts.length) break
    await Bun.sleep(BLOG_COVERS_POLL_MS)
  }

  await Bun.sleep(BLOG_COVERS_SETTLE_MS)
  const boxes: BlogCoverBox[] = JSON.parse(String(await read(browser, BLOG_COVERS_BOXES)))

  if (boxes.length !== posts.length) {
    throw new Error(
      `${sheet} shows ${boxes.length} of ${posts.length} covers. Is the site running there? Start it with bun run dev.`,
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

    const shot = await browser.send('Page.captureScreenshot', {
      format: BLOG_COVERS_FILE_TYPE,
      captureBeyondViewport: true,
      clip: { x: box.x, y: box.y, width: BLOG_COVER_WIDTH, height: BLOG_COVER_HEIGHT, scale: 1 },
    })
    const file = publicFile(pathOf(post))

    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, Buffer.from(String(shot.data), BLOG_COVERS_ENCODING))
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

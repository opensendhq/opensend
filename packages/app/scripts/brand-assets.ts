import {
  BLOG_COVERS_ENCODING,
  BRAND_ASSETS_SETTLE_MS,
  BRAND_FAVICON_PIXELS,
  BRAND_ICO_BITS,
  BRAND_ICO_HEAD_BYTES,
  BRAND_ICON_MIME,
  BRAND_ICONS,
  BRAND_MANIFEST_COLOR,
  BRAND_MANIFEST_DISPLAY,
  BRAND_MANIFEST_ICONS,
  BRAND_MANIFEST_INDENT,
  BRAND_MARK_CLEAR,
  BRAND_MARK_FILE_TYPE,
  BRAND_MARK_PAGE_PREFIX,
  BRAND_MARK_PIXELS,
  brandFaviconDocument,
  brandIconDocument,
  brandMarkDocument,
  brandMarkSvg,
} from '@/constants/scripts'
import { SYSTEM_PATHS } from '@/constants/system-paths'
import { openHeadlessBrowser } from '@/lib/headless-browser'
import type { BrandManifest, HeadlessBrowser } from '@/types/interfaces/scripts'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { PRODUCT_NAME } from '@repo/api/constants/product-config'
import {
  PRODUCT_MARK_COLOR,
  PRODUCT_MARK_PATH,
  PRODUCT_MARK_VIEWBOX,
} from '@repo/ui/constants/product-logo'
import { copyFileSync, mkdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const appDir = process.cwd()
const publicFile = (path: string): string => join(appDir, SYSTEM_PATHS.PUBLIC_DIR, path)

const saved = (path: string, content: Buffer | string): string => {
  const file = publicFile(path)

  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
  return file
}

const drawn = async (browser: HeadlessBrowser, page: string, pixels: number): Promise<Buffer> => {
  await browser.send('Emulation.setDeviceMetricsOverride', {
    width: pixels,
    height: pixels,
    deviceScaleFactor: 1,
    mobile: false,
  })
  await browser.send('Emulation.setDefaultBackgroundColorOverride', { color: BRAND_MARK_CLEAR })
  await browser.send('Page.navigate', { url: `${BRAND_MARK_PAGE_PREFIX}${encodeURIComponent(page)}` })
  await Bun.sleep(BRAND_ASSETS_SETTLE_MS)
  const shot = await browser.send('Page.captureScreenshot', { format: BRAND_MARK_FILE_TYPE })
  return Buffer.from(String(shot.data), BLOG_COVERS_ENCODING)
}

const icoOf = (png: Buffer, pixels: number): Buffer => {
  const head = Buffer.alloc(BRAND_ICO_HEAD_BYTES)

  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(1, 4)
  head.writeUInt8(pixels, 6)
  head.writeUInt8(pixels, 7)
  head.writeUInt16LE(1, 10)
  head.writeUInt16LE(BRAND_ICO_BITS, 12)
  head.writeUInt32LE(png.length, 14)
  head.writeUInt32LE(BRAND_ICO_HEAD_BYTES, 18)
  return Buffer.concat([head, png])
}

const manifest = (): BrandManifest => ({
  name: PRODUCT_NAME,
  short_name: PRODUCT_NAME,
  start_url: APP_PATHS.HOME,
  display: BRAND_MANIFEST_DISPLAY,
  background_color: BRAND_MANIFEST_COLOR,
  theme_color: BRAND_MANIFEST_COLOR,
  icons: BRAND_MANIFEST_ICONS.map((icon) => ({
    src: icon.path,
    sizes: `${icon.pixels}x${icon.pixels}`,
    type: BRAND_ICON_MIME,
  })),
})

const drawAll = async (): Promise<string[]> => {
  const browser = await openHeadlessBrowser()

  try {
    const mark = saved(
      APP_PATHS.BRAND_MARK,
      await drawn(
        browser,
        brandMarkDocument(PRODUCT_MARK_VIEWBOX, PRODUCT_MARK_PATH, PRODUCT_MARK_COLOR),
        BRAND_MARK_PIXELS,
      ),
    )
    const icons: string[] = []

    for (const icon of BRAND_ICONS) {
      icons.push(
        saved(
          icon.path,
          await drawn(
            browser,
            brandIconDocument(
              PRODUCT_MARK_VIEWBOX,
              PRODUCT_MARK_PATH,
              PRODUCT_MARK_COLOR,
              icon.pixels,
            ),
            icon.pixels,
          ),
        ),
      )
    }

    const favicon = saved(
      APP_PATHS.FAVICON,
      icoOf(
        await drawn(
          browser,
          brandFaviconDocument(PRODUCT_MARK_VIEWBOX, PRODUCT_MARK_PATH, PRODUCT_MARK_COLOR),
          BRAND_FAVICON_PIXELS,
        ),
        BRAND_FAVICON_PIXELS,
      ),
    )

    return [mark, ...icons, favicon]
  } finally {
    browser.close()
  }
}

const copyFont = (): string => {
  const file = publicFile(APP_PATHS.BRAND_FONT)

  mkdirSync(dirname(file), { recursive: true })
  copyFileSync(join(appDir, SYSTEM_PATHS.GEIST_FONT_SOURCE), file)
  return file
}

const written = [
  ...(await drawAll()),
  saved(
    APP_PATHS.FAVICON_VECTOR,
    brandMarkSvg(PRODUCT_MARK_VIEWBOX, PRODUCT_MARK_PATH, PRODUCT_MARK_COLOR),
  ),
  saved(APP_PATHS.WEB_MANIFEST, `${JSON.stringify(manifest(), null, BRAND_MANIFEST_INDENT)}\n`),
  copyFont(),
]

console.log(
  `brand assets: ${written.map((file) => `${file} (${statSync(file).size} bytes)`).join(', ')}`,
)

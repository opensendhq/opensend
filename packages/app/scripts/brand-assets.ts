import {
  BLOG_COVERS_ENCODING,
  BRAND_ASSETS_SETTLE_MS,
  BRAND_MARK_CLEAR,
  BRAND_MARK_FILE_TYPE,
  BRAND_MARK_PAGE_PREFIX,
  BRAND_MARK_PIXELS,
  brandMarkDocument,
} from '@/constants/scripts'
import { SYSTEM_PATHS } from '@/constants/system-paths'
import { openHeadlessBrowser } from '@/lib/headless-browser'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import {
  PRODUCT_MARK_COLOR,
  PRODUCT_MARK_PATH,
  PRODUCT_MARK_VIEWBOX,
} from '@repo/ui/constants/product-logo'
import { copyFileSync, mkdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const appDir = process.cwd()
const publicFile = (path: string): string => join(appDir, SYSTEM_PATHS.PUBLIC_DIR, path)

const markPage = (): string =>
  `${BRAND_MARK_PAGE_PREFIX}${encodeURIComponent(
    brandMarkDocument(PRODUCT_MARK_VIEWBOX, PRODUCT_MARK_PATH, PRODUCT_MARK_COLOR),
  )}`

const drawMark = async (): Promise<string> => {
  const browser = await openHeadlessBrowser()

  try {
    await browser.send('Emulation.setDeviceMetricsOverride', {
      width: BRAND_MARK_PIXELS,
      height: BRAND_MARK_PIXELS,
      deviceScaleFactor: 1,
      mobile: false,
    })
    await browser.send('Emulation.setDefaultBackgroundColorOverride', { color: BRAND_MARK_CLEAR })
    await browser.send('Page.navigate', { url: markPage() })
    await Bun.sleep(BRAND_ASSETS_SETTLE_MS)
    const shot = await browser.send('Page.captureScreenshot', { format: BRAND_MARK_FILE_TYPE })
    const file = publicFile(APP_PATHS.BRAND_MARK)

    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, Buffer.from(String(shot.data), BLOG_COVERS_ENCODING))
    return file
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

const written = [await drawMark(), copyFont()]

console.log(
  `brand assets: ${written.map((file) => `${file} (${statSync(file).size} bytes)`).join(', ')}`,
)

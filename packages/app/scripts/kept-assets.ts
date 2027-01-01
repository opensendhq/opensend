import { KEPT_ASSETS_APP_FLAG } from '@/constants/kept-assets'
import { SYSTEM_PATHS } from '@/constants/system-paths'
import { keepAssets } from '@/lib/kept-assets'
import { PRODUCT_APP_URL, PRODUCT_SITE_URL } from '@repo/api/constants/product-config'
import { join } from 'node:path'

const line = await keepAssets({
  origin: process.argv.includes(KEPT_ASSETS_APP_FLAG) ? PRODUCT_APP_URL : PRODUCT_SITE_URL,
  folder: join(process.cwd(), SYSTEM_PATHS.BUILD_CLIENT_DIR),
  now: new Date(),
})

console.log(`kept assets: ${line}`)

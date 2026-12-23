import {
  SITE_INDEX_NOW_FILE,
  SITE_INDEX_NOW_KEY,
  SITE_INDEX_NOW_MAX,
  SITE_INDEX_NOW_ORIGIN,
  SITE_INDEX_NOW_TYPE,
  SITE_INDEX_NOW_WAIT_MS,
} from '@/constants/site-index-now'
import { SYSTEM_PATHS } from '@/constants/system-paths'
import type { SiteChangedPages } from '@/types/interfaces/site-page-days'
import { INDEX_NOW_PATHS } from '@repo/api/constants/vendor-paths'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const file = join(process.cwd(), SYSTEM_PATHS.CHANGED_PAGES_FILE)

const told = async ({ origin, paths }: SiteChangedPages): Promise<string> => {
  if (paths.length === 0) return 'no page changed, so nobody was told'
  const answer = await fetch(`${SITE_INDEX_NOW_ORIGIN}${INDEX_NOW_PATHS.SUBMIT}`, {
    method: 'POST',
    headers: { 'content-type': SITE_INDEX_NOW_TYPE },
    body: JSON.stringify({
      host: new URL(origin).host,
      key: SITE_INDEX_NOW_KEY,
      keyLocation: `${origin}/${SITE_INDEX_NOW_FILE}`,
      urlList: paths.slice(0, SITE_INDEX_NOW_MAX).map((path) => `${origin}${path}`),
    }),
    signal: AbortSignal.timeout(SITE_INDEX_NOW_WAIT_MS),
  })
  return `${paths.length} changed pages sent, answered ${answer.status}`
}

try {
  const line = existsSync(file)
    ? await told(JSON.parse(readFileSync(file, 'utf8')) as SiteChangedPages)
    : 'this build did not say which pages changed, so nobody was told'
  console.log(`index now: ${line}`)
} catch (error) {
  console.log(`index now: not sent, ${error instanceof Error ? error.message : String(error)}`)
}

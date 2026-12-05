import type { Config } from '@react-router/dev/config'
import { readFileSync } from 'node:fs'

const paths = JSON.parse(
  readFileSync(new URL('./prerender-routes.json', import.meta.url), 'utf8'),
) as string[]

const portable = process.env.PORTABLE_BUILD === '1'

export default { ssr: false, prerender: portable ? undefined : paths } satisfies Config

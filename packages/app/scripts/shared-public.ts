import { SHARED_PUBLIC_FILES, SHARED_PUBLIC_SOURCE } from '@/constants/scripts'
import { SYSTEM_PATHS } from '@/constants/system-paths'
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'

const appDir = process.cwd()
const source = join(appDir, SHARED_PUBLIC_SOURCE)
const missing = SHARED_PUBLIC_FILES.filter((file) => !existsSync(join(source, file)))

if (missing.length > 0) {
  console.error(`shared public: ${SHARED_PUBLIC_SOURCE} lacks ${missing.join(', ')}`)
  process.exit(1)
}

for (const file of SHARED_PUBLIC_FILES) {
  const target = join(appDir, SYSTEM_PATHS.PUBLIC_DIR, file)
  mkdirSync(dirname(target), { recursive: true })
  copyFileSync(join(source, file), target)
}

console.log(
  `shared public: ${SHARED_PUBLIC_FILES.length} files copied from ${SHARED_PUBLIC_SOURCE}`,
)

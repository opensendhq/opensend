import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { brotliCompress } from 'node:zlib'
import {
  SERVER_PACKED_FILE,
  SERVER_PACKED_MIN_BYTES,
  SERVER_PACKED_SUFFIX,
} from '#server/constants/server'
import { SERVER_PACKED_OPTIONS } from '#server/constants/server-bundle'
import { SERVER_PATHS } from '#server/constants/server-paths'

const compress = promisify(brotliCompress)

const folder = join(import.meta.dir, SERVER_PATHS.BUNDLE_FOLDER, SERVER_PATHS.PACKED_SITE)

const packed = async (path: string): Promise<void> => {
  const plain = readFileSync(path)
  if (plain.byteLength < SERVER_PACKED_MIN_BYTES) return
  const small = await compress(plain, SERVER_PACKED_OPTIONS)
  if (small.byteLength < plain.byteLength) writeFileSync(`${path}${SERVER_PACKED_SUFFIX}`, small)
}

await Promise.all(
  readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && SERVER_PACKED_FILE.test(entry.name))
    .map((entry) => packed(join(entry.parentPath, entry.name))),
)

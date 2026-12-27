import { SERVER_PATHS } from '#server/constants/server-paths'

export const PACKED_TEST_ORIGIN: string = 'http://localhost:3000'

export const PACKED_TEST_SCRIPT: string = 'console.log("the script");'.repeat(200)

export const PACKED_TEST_NEXT_SCRIPT: string = 'console.log("new script");'.repeat(200)

export const PACKED_TEST_INDEX: string = `<!doctype html><title>the app</title>${'<p>hello</p>'.repeat(200)}`

export const PACKED_TEST_SCRIPT_FILE: string = 'app.js'

export const PACKED_TEST_SCRIPT_PATH: string = `${SERVER_PATHS.ASSETS}${PACKED_TEST_SCRIPT_FILE}`

export const PACKED_TEST_ODD_ADDRESSES: string[] = ['%00', 'a'.repeat(300), 'index.html/more']

export const PACKED_TEST_BROWSER: string = 'gzip, deflate, br, zstd'

export const PACKED_TEST_NO_BROTLI: string[] = ['gzip, deflate', 'gzip, br;q=0', 'br;q=0.0', '']

export const PACKED_TEST_COOKIES: string[] = ['session=one; Path=/; HttpOnly', 'data=two; Path=/']

export const PACKED_TEST_ROWS: number = 200

export const PACKED_TEST_TAG: RegExp = /^"[^"]+"$/

export const PACKED_TEST_PROCESSES: number = 4

export const PACKED_TEST_MIGRATING: string = [
  "import { applyMigrations, migrationsFolder, openServerDatabase } from '#server/lib/database'",
  'const { raw } = openServerDatabase(process.env.FOLDER)',
  'console.log(applyMigrations(raw, migrationsFolder()).length)',
].join('\n')

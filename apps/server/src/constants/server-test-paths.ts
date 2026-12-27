import type { ServerTestPaths } from '#server/types/interfaces/server-test-paths'

export const SERVER_TEST_PATHS: ServerTestPaths = {
  HOME: '/',
  WAIT: '/bin/sleep',
  DEEP_PAGE: '/domains',
  BUILT_PAGE: '/blog',
  BUILT_PAGE_SLASH: '/blog/',
  ASSET: '/assets/app.js',
  MISSING_ASSET: '/assets/missing.js',
  FONT: '/fonts/inter.woff2',
  OUTSIDE: '/..%2f..%2fsecret.txt',
  TRACKED: '/t/o/abc123',
  ENGINE_PUBLIC: '/t/',
  UNKNOWN_API: '/v1/nothing-here',
  PROXY_FOLDER: '/etc/caddy',
  TOOL_FOLDERS: '/usr/bin:/bin',
  ROOT_HOME: '/root',
  TERMINAL: '/dev/tty',
  CERT_SUBJECT: '/CN=localhost',
  HOOK_CERT_SUBJECT: '/CN=hooks.example.com',
  RENEWED_SUBJECT: '/CN=renewed.localhost',
}

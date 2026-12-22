import type { SystemPaths } from '@/types/interfaces/system-paths'

export const SYSTEM_PATHS: SystemPaths = {
  BUILD_CLIENT_DIR: 'build/client',
  PUBLIC_DIR: 'public',
  APP_DIR: 'app',
  PRERENDER_ROUTES_FILE: 'prerender-routes.json',
  SITEMAP_FILE: 'sitemap.xml',
  ROBOTS_FILE: 'robots.txt',
  INSTALLER_FILE: 'install.sh',
  SERVER_INSTALLER_SOURCE: '../../apps/server/deploy/install-docker.sh',
  LLMS_FILE: 'llms.txt',
  LLMS_FULL_FILE: 'llms-full.txt',
  HEADERS_FILE: '_headers',
  HEADERS_TWINS: '/*.md',
  HEADERS_TWIN_PAGE: '/:splat',
  API_CATALOG_FILE: '.well-known/api-catalog',
  PAGE_HTML_FILE: 'index.html',
  BLOG_FEED_FILE: 'blog/rss.xml',
  CHANGELOG_DIR: 'changelog',
  RSS_FILE: 'rss.xml',
  BLOG_COVERS_DIR: 'blog/covers',
  BLOG_COVERS_LARGE_DIR: 'blog/covers/2x',
  SHARE_DIR: 'share',
  GEIST_FONT_SOURCE:
    '../../packages/ui/node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2',
  GEIST_MONO_FONT_SOURCE:
    '../../packages/ui/node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2',
  CHROME_MAC: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  CHROMIUM_MAC: '/Applications/Chromium.app/Contents/MacOS/Chromium',
  CHROME_LINUX: '/usr/bin/google-chrome',
  CHROMIUM_LINUX: '/usr/bin/chromium',
}

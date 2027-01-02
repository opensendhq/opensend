import { APP_PATHS } from '@repo/api/constants/app-paths'
import type { SystemPaths } from '@/types/interfaces/system-paths'

export const SYSTEM_PATHS: SystemPaths = {
  BUILD_CLIENT_DIR: 'build/client',
  PUBLIC_DIR: 'public',
  APP_DIR: 'app',
  PRERENDER_ROUTES_FILE: 'prerender-routes.json',
  BLOG_HEADS_FILE: '../../packages/app/constants/blog-heads.generated.ts',
  SITE_RELEASES_FILE: '../../packages/app/constants/site-releases.generated.ts',
  SITE_SHARE_PATHS_FILE: '../../packages/app/constants/site-share-paths.generated.ts',
  TEMPLATE_SHOTS_FILE: '../../packages/app/constants/template-shots.generated.ts',
  SITEMAP_FILE: 'sitemap.xml',
  ROBOTS_FILE: 'robots.txt',
  INSTALLER_FILE: 'install.sh',
  SERVER_INSTALLER_SOURCE: '../../apps/server/deploy/install-docker.sh',
  LLMS_FILE: 'llms.txt',
  LLMS_FULL_FILE: 'llms-full.txt',
  HEADERS_FILE: '_headers',
  HEADERS_TWINS: '/*.md',
  HEADERS_TWIN_PAGE: '/:splat',
  HEADERS_SKILLS: '/.well-known/agent-skills/*',
  HEADERS_TEMPLATE_PREVIEWS: '/templates/preview/*',
  API_CATALOG_FILE: '.well-known/api-catalog',
  AI_CATALOG_FILE: '.well-known/ai-catalog.json',
  MCP_SERVER_CARD_FILE: '.well-known/mcp/server-card.json',
  AGENT_SKILLS_FILE: '.well-known/agent-skills/index.json',
  AGENT_SKILLS_SOURCE: '../../skills',
  AGENT_SKILL_FILE: 'SKILL.md',
  MCP_REGISTRY_SOURCE: '../../packages/cli/server.json',
  MCP_REGISTRY_PROOF_FILE: '.well-known/mcp-registry-auth',
  PAGE_DAYS_FILE: 'page-days.json',
  ASSETS_DIR: 'assets',
  KEPT_ASSETS_FILE: 'kept-assets.json',
  CHANGED_PAGES_FILE: 'build/changed-pages.json',
  REDIRECTS_FILE: '_redirects',
  PAGE_HTML_FILE: 'index.html',
  BLOG_FEED_FILE: 'blog/rss.xml',
  CHANGELOG_DIR: 'changelog',
  RSS_FILE: 'rss.xml',
  BLOG_COVERS_DIR: 'blog/covers',
  BLOG_COVERS_LARGE_DIR: 'blog/covers/2x',
  SHARE_DIR: 'share',
  DESIGN_STYLES_SOURCE: '../../packages/ui/styles/design-system.css',
  PIXEL_START_SOURCE: '../../packages/ui/lib/pixel-start.ts',
  CLI_PAGE_FILE: '../../packages/cli/constants/cli-page.generated.ts',
  GEIST_FONT_SOURCE:
    '../../packages/ui/node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2',
  GEIST_MONO_FONT_SOURCE:
    '../../packages/ui/node_modules/@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2',
  CHROME_MAC: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  CHROMIUM_MAC: '/Applications/Chromium.app/Contents/MacOS/Chromium',
  CHROME_LINUX: '/usr/bin/google-chrome',
  CHROMIUM_LINUX: '/usr/bin/chromium',
}

export const SITE_PAGE_SHAPES: string[] = ['/:a', '/:a/:b', '/:a/:b/:c', '/:a/:b/:c/:d']

export const SITE_MOVED_PAGES: string[][] = [['/providers', APP_PATHS.SELF_HOST]]

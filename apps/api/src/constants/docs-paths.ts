import type { DocsPaths } from '#api/types/interfaces/docs-paths'
import { APP_PATHS } from '#api/constants/app-paths'

export const DOCS_PATHS: DocsPaths = {
  SDK_CHANGELOG: '/docs/sdk/changelog',
  MCP: '/docs/mcp',
  API: '/docs/api',
  ERRORS: '/docs/errors',
  CONNECTIONS: '/docs/connections',
}

export const DOCS_PAGE_PREFIX: string = `${APP_PATHS.DOCS}/`

export const docsPagePath = (slug: string): string => `${DOCS_PAGE_PREFIX}${slug}`

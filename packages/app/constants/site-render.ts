import { APP_PATHS } from '@repo/api/constants/app-paths'

export const SITE_RENDER_INLINE_BYTES: number = Number.POSITIVE_INFINITY

export const SITE_RENDER_HEAD_END: string = '</head>'

export const SITE_RENDER_TAKE_OVER_MS: number = 3_000

export const SITE_RENDER_SCRIPT_PRELOAD: RegExp = /<link rel="modulepreload"([^>]*)>/g

export const SITE_RENDER_LATE_PRELOAD: string = '<link rel="modulepreload" fetchpriority="low"$1>'

export const SITE_REFERENCE_PATHS: string[] = [
  APP_PATHS.DOCS_API_RESOURCE,
  APP_PATHS.DOCS_SDK_RESOURCE,
  APP_PATHS.DOCS_CLI_RESOURCE,
  APP_PATHS.DOCS_MCP_RESOURCE,
]

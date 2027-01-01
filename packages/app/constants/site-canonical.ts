import { APP_PATHS } from '@repo/api/constants/app-paths'

const areaOf = (pattern: string): string => pattern.slice(0, pattern.indexOf(':'))

export const SITE_REFERENCE_AREA: string = areaOf(APP_PATHS.DOCS_API_RESOURCE)

export const SITE_REFERENCE_FACE_AREAS: string[] = [
  APP_PATHS.DOCS_SDK_RESOURCE,
  APP_PATHS.DOCS_CLI_RESOURCE,
  APP_PATHS.DOCS_MCP_RESOURCE,
].map(areaOf)

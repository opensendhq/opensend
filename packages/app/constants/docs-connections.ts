import type { DocsConnectionsSections } from '@/types/interfaces/docs'
import { DOCS_PAGE_PREFIX, DOCS_PATHS } from '@repo/api/constants/docs-paths'

export const DOCS_CONNECTIONS_SECTIONS: DocsConnectionsSections = {
  NO_CODE: 'no-code',
  SIGN_IN_EMAILS: 'sign-in-emails',
  WAREHOUSE: 'warehouse',
}

export const DOCS_CONNECTIONS_SLUG: string = DOCS_PATHS.CONNECTIONS.slice(DOCS_PAGE_PREFIX.length)

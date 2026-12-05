import type { SiteRepositoryPaths } from '@/types/interfaces/site-repository-paths'
import { PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'

export const SITE_REPOSITORY_PATHS: SiteRepositoryPaths = {
  ISSUES: '/issues',
}

export const SITE_ISSUES_URL: string = `${PRODUCT_REPOSITORY_URL}${SITE_REPOSITORY_PATHS.ISSUES}`

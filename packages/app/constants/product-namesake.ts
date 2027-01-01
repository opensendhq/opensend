import type { ProductNamesake } from '@/types/interfaces/product-namesake'
import {
  PRODUCT_DOMAIN,
  PRODUCT_LANGUAGE_PACKAGE,
  PRODUCT_NAME,
  PRODUCT_PACKAGE,
  PRODUCT_REPOSITORY_NAME,
  PRODUCT_REPOSITORY_OWNER,
  PRODUCT_SLUG,
} from '@repo/api/constants/product-config'

export const PRODUCT_NAMESAKE: ProductNamesake = {
  product: PRODUCT_NAME,
  domain: PRODUCT_DOMAIN,
  repository: `${PRODUCT_REPOSITORY_OWNER}/${PRODUCT_REPOSITORY_NAME}`,
  npm: PRODUCT_PACKAGE,
  package: PRODUCT_LANGUAGE_PACKAGE,
  slug: PRODUCT_SLUG,
}

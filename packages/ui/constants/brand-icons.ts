import { BRANDS } from '#ui/constants/brands'
import { PRODUCT_MARK_PATH, PRODUCT_MARK_VIEWBOX } from '#ui/constants/product-logo'
import { brandIcon, shapeIcon } from '#ui/lib/brand-icon'
import type { BrandIcons } from '#ui/types/interfaces/docs'

export const BRAND_ICONS: BrandIcons = {
  PRODUCT: shapeIcon({ path: PRODUCT_MARK_PATH, viewBox: PRODUCT_MARK_VIEWBOX }),
  GITHUB: brandIcon(BRANDS, 'github'),
  LINKEDIN: brandIcon(BRANDS, 'linkedin'),
  MCP: brandIcon(BRANDS, 'mcp'),
  REACT_EMAIL: brandIcon(BRANDS, 'react-email'),
  X: brandIcon(BRANDS, 'x'),
}

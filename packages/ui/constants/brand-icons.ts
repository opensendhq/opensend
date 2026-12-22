import { PRODUCT_MARK_PATH, PRODUCT_MARK_VIEWBOX } from '#ui/constants/product-logo'
import { brandIcon, shapeIcon } from '#ui/lib/brand-icon'
import type { BrandIcons } from '#ui/types/interfaces/docs'

export const BRAND_ICONS: BrandIcons = {
  PRODUCT: shapeIcon({ path: PRODUCT_MARK_PATH, viewBox: PRODUCT_MARK_VIEWBOX }),
  CURL: brandIcon('curl'),
  DOCKER: brandIcon('docker'),
  DOTNET: brandIcon('dotnet'),
  FACEBOOK: brandIcon('facebook'),
  GITHUB: brandIcon('github'),
  GO: brandIcon('go'),
  HACKER_NEWS: brandIcon('hacker-news'),
  JAVA: brandIcon('java'),
  LARAVEL: brandIcon('laravel'),
  LINKEDIN: brandIcon('linkedin'),
  MCP: brandIcon('mcp'),
  NODE: brandIcon('node'),
  PHP: brandIcon('php'),
  PYTHON: brandIcon('python'),
  REACT: brandIcon('react'),
  REDDIT: brandIcon('reddit'),
  REACT_EMAIL: brandIcon('react-email'),
  RESEND: brandIcon('resend'),
  RUBY: brandIcon('ruby'),
  RUST: brandIcon('rust'),
  TYPESCRIPT: brandIcon('typescript'),
  WHATSAPP: brandIcon('whatsapp'),
  X: brandIcon('x'),
}

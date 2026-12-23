import { APP_PATHS } from '@repo/api/constants/app-paths'
import {
  PRODUCT_DOMAIN,
  PRODUCT_REPOSITORY_NAME,
  PRODUCT_REPOSITORY_OWNER,
  PRODUCT_SLUG,
} from '@repo/api/constants/product-config'

export const SITE_SERVER_CARD_SCHEMA: string =
  'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json'

export const SITE_SERVER_CARD_TYPE: string = 'application/mcp-server-card+json'

export const SITE_SERVER_CARD_SOURCE: string = 'github'

export const SITE_SERVER_CARD_ICON_TYPE: string = 'image/png'

export const SITE_SERVER_CARD_ICONS: Record<string, string> = {
  [APP_PATHS.BRAND_ICON_SMALL]: '192x192',
  [APP_PATHS.BRAND_ICON]: '512x512',
}

export const SITE_MCP_REGISTRY_PROOF: string =
  'v=MCPv1; k=ed25519; p=iRSULvF8Kv8qJhowqGxJVNPRnsRIyzd4kD9QfVNTzZo='

export const SITE_AI_CATALOG_TYPE: string = 'application/ai-catalog+json'

export const SITE_AI_CATALOG_VERSION: string = '1.0'

export const SITE_AI_CATALOG_REL: string = 'ai-catalog'

export const SITE_AI_CATALOG_HOST: string = `did:web:${PRODUCT_DOMAIN}`

export const SITE_AI_CATALOG_MCP: string = `urn:air:${PRODUCT_DOMAIN}:${PRODUCT_SLUG}:mcp`

export const SITE_SKILLS_SCHEMA: string =
  'https://schemas.agentskills.io/discovery/0.2.0/schema.json'

export const SITE_SKILL_TYPE: string = 'skill-md'

export const SITE_SKILL_DIGEST: string = 'sha256'

export const SITE_SKILL_FIELD: RegExp = /^(name|description): (.+)$/gm

export const SITE_SKILL_NAMES: string[] = [PRODUCT_SLUG]

export const SITE_SKILL_INSTALL: string = `npx skills add ${PRODUCT_REPOSITORY_OWNER}/${PRODUCT_REPOSITORY_NAME}`

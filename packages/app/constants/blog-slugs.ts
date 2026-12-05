import type { BlogSlugs } from '@/types/interfaces/blog'
import { APP_SLUG } from '@repo/api/constants/app-config'
import { PRODUCT_SLUG } from '@repo/api/constants/product-config'

export const BLOG_SLUGS: BlogSlugs = {
  AGENTS: 'email-api-for-ai-agents',
  ALTERNATIVES: 'resend-alternatives',
  ANNOUNCEMENT: 'open-source-alternative-to-resend',
  MIGRATION: 'migrate-from-resend',
  OPEN_SOURCE: 'resend-but-open-source',
  PLATFORM: `what-is-${APP_SLUG}`,
  PRICING: 'resend-pricing',
  SELF_HOSTED: 'self-hosted-email-api',
  TWO_KINDS: 'transactional-vs-marketing-email',
  WHAT_IT_IS: `what-is-${PRODUCT_SLUG}`,
}

import type { BlogSlugs } from '@/types/interfaces/blog'
import { APP_SLUG } from '@repo/api/constants/app-config'
import { PRODUCT_SLUG } from '@repo/api/constants/product-config'

export const BLOG_SLUGS: BlogSlugs = {
  AGENTS: 'email-api-for-ai-agents',
  ALTERNATIVES: 'resend-alternatives',
  ANNOUNCEMENT: 'open-source-alternative-to-resend',
  CLOUDFLARE_EMAIL: 'cloudflare-email-pricing',
  DUPLICATES: 'duplicate-emails',
  INTEGRATION_TEST: 'integration-test-email',
  LOOKALIKES: 'gmail-typo-domains',
  MAGIC_LINKS: 'magic-link-expired',
  MIGRATION: 'migrate-from-resend',
  NOT_FOUND: 'dns-record-not-found',
  OPEN_SOURCE: 'resend-but-open-source',
  PLATFORM: `what-is-${APP_SLUG}`,
  PRICING: 'resend-pricing',
  PROMPT_INJECTION: 'email-prompt-injection',
  SELF_HOSTED: 'self-hosted-email-api',
  SES_BOUNCES: 'amazon-ses-bounce-rate',
  SES_DASHBOARDS: 'amazon-ses-dashboard',
  SES_PRICING: 'amazon-ses-pricing',
  SES_SANDBOX: 'amazon-ses-sandbox',
  STARTUPS: 'what-startups-send-email-with',
  THREE_SERVICES: 'resend-vs-amazon-ses-vs-cloudflare',
  TWO_KINDS: 'transactional-vs-marketing-email',
  VALIDATORS: 'email-validation-compared',
  WHAT_IT_IS: `what-is-${PRODUCT_SLUG}`,
}

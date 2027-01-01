import { BLOG_SLUGS } from '@/constants/blog-slugs'
import { docsPagePath } from '@/constants/docs-nav'
import { DOCS_WAY_HEADS } from '@/constants/docs-way-heads'
import { SITE_MIGRATE_SOURCE } from '@/constants/site-pages'
import { SITE_AMAZON_SES_PATH, SITE_CLOUDFLARE_PATH } from '@/constants/site-sending'
import { APP_SLUG } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { PRODUCT_REPOSITORY_URL } from '@repo/api/constants/product-config'

const feature = (slug: string): string => fillPath(APP_PATHS.FEATURE, { feature: slug })

const post = (slug: string): string => fillPath(APP_PATHS.BLOG_POST, { post: slug })

export const BLOG_LINKS: Record<string, string> = {
  emailApi: feature('email-api'),
  smtp: feature('smtp'),
  templates: feature('templates'),
  inbound: feature('inbound'),
  inboxes: feature('inboxes'),
  webhooks: feature('webhooks'),
  broadcasts: feature('broadcasts'),
  audiences: feature('audiences'),
  automations: feature('automations'),
  domains: feature('domains'),
  suppressions: feature('suppressions'),
  metrics: feature('metrics'),
  logs: feature('logs'),
  apiKeys: feature('api-keys'),
  ask: feature('ask-anything'),
  agents: APP_PATHS.AGENTS,
  pricing: APP_PATHS.PRICING,
  migrate: fillPath(APP_PATHS.MIGRATE_PROVIDER, { provider: SITE_MIGRATE_SOURCE }),
  platform: fillPath(APP_PATHS.PROVIDER, { provider: APP_SLUG }),
  amazonSes: SITE_AMAZON_SES_PATH,
  cloudflareEmail: SITE_CLOUDFLARE_PATH,
  selfHost: APP_PATHS.SELF_HOST,
  privacy: APP_PATHS.PRIVACY,
  security: APP_PATHS.SECURITY,
  contact: APP_PATHS.CONTACT,
  about: APP_PATHS.ABOUT,
  repository: PRODUCT_REPOSITORY_URL,
  apiDocs: docsPagePath('api'),
  sdkDocs: docsPagePath('sdk'),
  cliDocs: docsPagePath('cli'),
  mcpDocs: docsPagePath('mcp'),
  resendDocs: docsPagePath('resend'),
  hosting: docsPagePath('self-hosting'),
  sandboxDocs: docsPagePath('sandbox'),
  sendingDocs: docsPagePath('sending'),
  broadcastsDocs: docsPagePath('broadcasts'),
  limitsDocs: docsPagePath('limits'),
  amazonSesDocs: docsPagePath(DOCS_WAY_HEADS.AMAZON_SES.slug),
  cloudflareDocs: docsPagePath(DOCS_WAY_HEADS.CLOUDFLARE.slug),
  smtpDocs: docsPagePath(DOCS_WAY_HEADS.SMTP.slug),
  postAgents: post(BLOG_SLUGS.AGENTS),
  postAlternatives: post(BLOG_SLUGS.ALTERNATIVES),
  postAnnouncement: post(BLOG_SLUGS.ANNOUNCEMENT),
  postCloudflareEmail: post(BLOG_SLUGS.CLOUDFLARE_EMAIL),
  postDuplicates: post(BLOG_SLUGS.DUPLICATES),
  postIntegrationTest: post(BLOG_SLUGS.INTEGRATION_TEST),
  postLookalikes: post(BLOG_SLUGS.LOOKALIKES),
  postMagicLinks: post(BLOG_SLUGS.MAGIC_LINKS),
  postMigration: post(BLOG_SLUGS.MIGRATION),
  postNotFound: post(BLOG_SLUGS.NOT_FOUND),
  postOpenSource: post(BLOG_SLUGS.OPEN_SOURCE),
  postPlatform: post(BLOG_SLUGS.PLATFORM),
  postPricing: post(BLOG_SLUGS.PRICING),
  postPromptInjection: post(BLOG_SLUGS.PROMPT_INJECTION),
  postSelfHosted: post(BLOG_SLUGS.SELF_HOSTED),
  postSesBounces: post(BLOG_SLUGS.SES_BOUNCES),
  postSesDashboards: post(BLOG_SLUGS.SES_DASHBOARDS),
  postSesPricing: post(BLOG_SLUGS.SES_PRICING),
  postSesSandbox: post(BLOG_SLUGS.SES_SANDBOX),
  postStartups: post(BLOG_SLUGS.STARTUPS),
  postThreeServices: post(BLOG_SLUGS.THREE_SERVICES),
  postTwoKinds: post(BLOG_SLUGS.TWO_KINDS),
  postValidators: post(BLOG_SLUGS.VALIDATORS),
  postWhatItIs: post(BLOG_SLUGS.WHAT_IT_IS),
}

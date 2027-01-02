import { DOCS_HEADS } from '@/constants/docs-heads'
import { DOCS_MOVE_HEADS } from '@/constants/docs-move-heads'
import { siteServerHas } from '@/constants/site-changelog-npm'
import { siteMigratePath } from '@/constants/site-migrate-links'
import {
  SITE_AMAZON_SES_PATH,
  SITE_CLOUDFLARE_PATH,
  SITE_ENGINE_PATH,
  SITE_OPEN_EMAIL_PATH,
  SITE_PLATFORM_PATH,
} from '@/constants/site-sending'
import {
  SITE_SERVER_AMAZON_SES_VERSION,
  SITE_SERVER_CLOUDFLARE_VERSION,
} from '@/constants/site-server-versions'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { CLOUDFLARE_EMAIL_NAME } from '@repo/api/constants/cloudflare-names'
import { APP_NAME } from '@repo/api/constants/app-config'
import { SITE_META_TITLE_SHOWN } from '@/constants/site-meta'
import { SITE_TOOLS, siteToolPath } from '@/constants/site-tools'
import { PRODUCT_NAME, productTitle } from '@repo/api/constants/product-config'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import type { SiteMetaCopy } from '@/types/interfaces/site-meta'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { fillPath } from '@repo/api/constants/paths'

export const SITE_META_COPY_MIN: number = 110

export const SITE_META_COPY_MAX: number = 160

const feature = (slug: string): string => fillPath(APP_PATHS.FEATURE, { feature: slug })

const agent = (slug: string): string => fillPath(APP_PATHS.AGENT_CLIENT, { client: slug })

const moveTitle = (service: string): string => {
  const title = m['site.meta.moveTitle']({ service })
  return productTitle(title).length > SITE_META_TITLE_SHOWN
    ? m['site.meta.moveTitleShort']({ service })
    : title
}

const moveCopy = (service: string, description: () => string): SiteMetaCopy => ({
  title: () => moveTitle(service),
  description,
})

export const SITE_META_COPY: Record<string, SiteMetaCopy> = {
  [APP_PATHS.ABOUT]: {
    description: () => m['site.meta.about']({ product: PRODUCT_NAME, platform: APP_NAME }),
  },
  [APP_PATHS.ACCESSIBILITY]: {
    description: () => m['site.meta.accessibility']({ product: PRODUCT_NAME }),
  },
  [APP_PATHS.AGENTS]: {
    title: () => m['site.meta.agentsTitle'](),
    description: () => m['site.meta.agents']({ product: PRODUCT_NAME }),
  },
  [APP_PATHS.HOSTING_CHOICE]: {
    title: () => m['site.meta.hostingChoiceTitle'](),
    description: () => m['site.meta.hostingChoice']({ product: PRODUCT_NAME }),
  },
  [APP_PATHS.CONTACT]: {
    description: () => m['site.meta.contact']({ product: PRODUCT_NAME }),
  },
  [APP_PATHS.CONTRIBUTE]: {
    description: () => m['site.meta.contribute']({ product: PRODUCT_NAME }),
  },
  [APP_PATHS.DEVELOPERS]: {
    title: () => m['site.meta.developersTitle'](),
    description: () => m['site.meta.developers'](),
  },
  [APP_PATHS.FEATURES]: {
    title: () => m['site.meta.featuresTitle'](),
    description: () => m['site.meta.features']({ product: PRODUCT_NAME }),
  },
  [feature('api-keys')]: {
    title: () => m['site.meta.apiKeysTitle'](),
    description: () => m['site.meta.apiKeys'](),
  },
  [feature('ask-anything')]: {
    title: () => m['site.meta.askTitle'](),
    description: () => m['site.meta.ask']({ product: PRODUCT_NAME }),
  },
  [feature('audiences')]: {
    title: () => m['site.meta.audiencesTitle'](),
    description: () => m['site.meta.audiences'](),
  },
  [feature('automations')]: {
    title: () => m['site.meta.automationsTitle'](),
    description: () => m['site.meta.automations']({ product: PRODUCT_NAME }),
  },
  [feature('broadcasts')]: {
    title: () => m['site.meta.broadcastsTitle'](),
    description: () => m['site.meta.broadcasts'](),
  },
  [feature('domains')]: {
    title: () => m['site.meta.domainsTitle'](),
    description: () => m['site.meta.domains']({ product: PRODUCT_NAME }),
  },
  [feature('email-api')]: {
    title: () => m['site.meta.emailApiTitle'](),
    description: () => m['site.meta.emailApi'](),
  },
  [feature('inbound')]: {
    title: () => m['site.meta.inboundTitle'](),
    description: () => m['site.meta.inbound']({ product: PRODUCT_NAME }),
  },
  [feature('inboxes')]: {
    title: () => m['site.meta.inboxesTitle'](),
    description: () => m['site.meta.inboxes']({ product: PRODUCT_NAME }),
  },
  [feature('cli')]: {
    title: () => m['site.meta.commandLineTitle'](),
    description: () => m['site.meta.commandLine']({ product: PRODUCT_NAME }),
  },
  [feature('logs')]: {
    title: () => m['site.meta.logsTitle'](),
    description: () => m['site.meta.logs'](),
  },
  [feature('metrics')]: {
    title: () => m['site.meta.metricsTitle'](),
    description: () => m['site.meta.metrics'](),
  },
  [feature('smtp')]: {
    title: () => m['site.meta.smtpTitle'](),
    description: () => m['site.meta.smtp']({ product: PRODUCT_NAME }),
  },
  [feature('suppressions')]: {
    title: () => m['site.meta.suppressionsTitle'](),
    description: () => m['site.meta.suppressions'](),
  },
  [feature('templates')]: {
    title: () => m['site.meta.templatesTitle'](),
    description: () => m['site.meta.templates'](),
  },
  [feature('webhooks')]: {
    title: () => m['site.meta.webhooksTitle'](),
    description: () => m['site.meta.webhooks'](),
  },
  [APP_PATHS.MARKETING]: {
    title: () => m['site.meta.marketingTitle'](),
    description: () => m['site.meta.marketing'](),
  },
  [APP_PATHS.TRANSACTIONAL]: {
    title: () => m['site.meta.transactionalTitle'](),
    description: () => m['site.meta.transactional'](),
  },
  [APP_PATHS.MIGRATE]: {
    description: () => m['site.meta.migrateHub']({ product: PRODUCT_NAME }),
  },
  [siteMigratePath(DOCS_HEADS.RESEND.slug)]: moveCopy(DOCS_HEADS.RESEND.label, () =>
    m['site.meta.migrate'](),
  ),
  [siteMigratePath(DOCS_MOVE_HEADS.SENDGRID.slug)]: moveCopy(DOCS_MOVE_HEADS.SENDGRID.label, () =>
    m['site.meta.moveSendgrid'](),
  ),
  [siteMigratePath(DOCS_MOVE_HEADS.MAILGUN.slug)]: moveCopy(DOCS_MOVE_HEADS.MAILGUN.label, () =>
    m['site.meta.moveMailgun'](),
  ),
  [siteMigratePath(DOCS_MOVE_HEADS.POSTMARK.slug)]: moveCopy(DOCS_MOVE_HEADS.POSTMARK.label, () =>
    m['site.meta.movePostmark'](),
  ),
  [siteMigratePath(DOCS_MOVE_HEADS.MAILCHIMP.slug)]: moveCopy(DOCS_MOVE_HEADS.MAILCHIMP.label, () =>
    m['site.meta.moveMailchimp'](),
  ),
  [siteMigratePath(DOCS_MOVE_HEADS.CUSTOMER_IO.slug)]: moveCopy(DOCS_MOVE_HEADS.CUSTOMER_IO.label, () =>
    m['site.meta.moveCustomerIo'](),
  ),
  [APP_PATHS.PRICING]: {
    title: () => m['site.meta.pricingTitle'](),
    description: () => m['site.meta.pricing']({ product: PRODUCT_NAME }),
  },
  [APP_PATHS.PRIVACY]: {
    title: () => m['site.meta.privacyTitle'](),
    description: () => m['site.meta.privacy']({ product: PRODUCT_NAME }),
  },
  [APP_PATHS.TERMS]: {
    title: () => m['site.meta.termsTitle'](),
    description: () => m['site.meta.terms']({ product: PRODUCT_NAME }),
  },
  [APP_PATHS.REACT_EMAIL]: {
    title: () => m['site.meta.reactEmailTitle'](),
    description: () => m['site.meta.reactEmail'](),
  },
  [APP_PATHS.TOOLS]: {
    title: () => m['site.tools.hub.searchTitle'](),
    description: () => m['site.tools.hub.description'](),
  },
  ...Object.fromEntries(
    SITE_TOOLS.map((tool) => [
      siteToolPath(tool.id),
      { title: tool.searchTitle, description: tool.description },
    ]),
  ),
  [APP_PATHS.SECURITY]: {
    description: () => m['site.meta.security']({ product: PRODUCT_NAME }),
  },
  [APP_PATHS.SELF_HOST]: {
    title: () => m['site.meta.selfHostTitle'](),
    description: () => m['site.meta.selfHost']({ product: PRODUCT_NAME }),
  },
  [APP_PATHS.SUPPORT]: {
    description: () => m['site.meta.support']({ product: PRODUCT_NAME }),
  },
  [SITE_PLATFORM_PATH]: {
    title: () => m['site.meta.providerTitle']({ provider: APP_NAME }),
    description: () => m['site.meta.platform']({ product: PRODUCT_NAME, platform: APP_NAME }),
  },
  [SITE_ENGINE_PATH]: {
    title: () => m['site.meta.engineTitle'](),
    description: () => m['site.meta.engine']({ product: PRODUCT_NAME }),
  },
  [SITE_OPEN_EMAIL_PATH]: {
    title: () => m['site.meta.providerTitle']({ provider: OPEN_EMAIL_NAME }),
    description: () =>
      m['site.meta.openEmail']({ product: PRODUCT_NAME, openEmail: OPEN_EMAIL_NAME }),
  },
  [SITE_CLOUDFLARE_PATH]: {
    title: () => m['site.meta.providerDashboardTitle']({ provider: CLOUDFLARE_EMAIL_NAME }),
    description: () =>
      siteServerHas(SITE_SERVER_CLOUDFLARE_VERSION)
        ? m['site.meta.cloudflare']({ product: PRODUCT_NAME, provider: CLOUDFLARE_EMAIL_NAME })
        : m['site.meta.cloudflareNext']({
            provider: CLOUDFLARE_EMAIL_NAME,
            version: SITE_SERVER_CLOUDFLARE_VERSION,
          }),
  },
  [SITE_AMAZON_SES_PATH]: {
    title: () => m['site.meta.providerDashboardTitle']({ provider: AMAZON_SES_NAME }),
    description: () =>
      siteServerHas(SITE_SERVER_AMAZON_SES_VERSION)
        ? m['site.meta.amazonSes']({ product: PRODUCT_NAME, provider: AMAZON_SES_NAME })
        : m['site.meta.amazonSesNext']({
            provider: AMAZON_SES_NAME,
            version: SITE_SERVER_AMAZON_SES_VERSION,
          }),
  },
  [APP_PATHS.SENDING_ENGINE]: {
    title: () => m['site.meta.wayEngineTitle'](),
    description: () => m['site.meta.wayEngine']({ product: PRODUCT_NAME }),
  },
  [APP_PATHS.SENDING_PLATFORM]: {
    title: () => m['site.meta.wayTitle']({ provider: APP_NAME }),
    description: () => m['site.meta.wayPlatform']({ product: PRODUCT_NAME, provider: APP_NAME }),
  },
  [APP_PATHS.SENDING_OPEN_EMAIL]: {
    title: () => m['site.meta.wayTitle']({ provider: OPEN_EMAIL_NAME }),
    description: () =>
      m['site.meta.wayOpenEmail']({ product: PRODUCT_NAME, provider: OPEN_EMAIL_NAME }),
  },
  [APP_PATHS.SENDING_CLOUDFLARE]: {
    title: () => m['site.meta.wayTitle']({ provider: CLOUDFLARE_EMAIL_NAME }),
    description: () =>
      m['site.meta.wayCloudflare']({ product: PRODUCT_NAME, provider: CLOUDFLARE_EMAIL_NAME }),
  },
  [APP_PATHS.SENDING_AMAZON_SES]: {
    title: () => m['site.meta.wayTitle']({ provider: AMAZON_SES_NAME }),
    description: () =>
      m['site.meta.wayAmazonSes']({ product: PRODUCT_NAME, provider: AMAZON_SES_NAME }),
  },
  [agent('claude')]: {
    title: () => m['site.meta.agentClaudeTitle'](),
    description: () => m['site.meta.agentClaude']({ product: PRODUCT_NAME }),
  },
  [agent('chatgpt')]: {
    title: () => m['site.meta.agentChatgptTitle'](),
    description: () => m['site.meta.agentChatgpt']({ product: PRODUCT_NAME }),
  },
  [agent('claude-code')]: {
    title: () => m['site.meta.agentClaudeCodeTitle'](),
    description: () => m['site.meta.agentClaudeCode']({ product: PRODUCT_NAME }),
  },
  [agent('cursor')]: {
    title: () => m['site.meta.agentCursorTitle'](),
    description: () => m['site.meta.agentCursor'](),
  },
  [agent('codex')]: {
    title: () => m['site.meta.agentCodexTitle'](),
    description: () => m['site.meta.agentCodex']({ product: PRODUCT_NAME }),
  },
  [agent('github-copilot')]: {
    title: () => m['site.meta.agentCopilotTitle'](),
    description: () => m['site.meta.agentCopilot'](),
  },
  [agent('gemini-cli')]: {
    title: () => m['site.meta.agentGeminiTitle'](),
    description: () => m['site.meta.agentGemini']({ product: PRODUCT_NAME }),
  },
  [agent('v0')]: {
    title: () => m['site.meta.agentV0Title'](),
    description: () => m['site.meta.agentV0']({ product: PRODUCT_NAME }),
  },
  [agent('bolt')]: {
    title: () => m['site.meta.agentBoltTitle'](),
    description: () => m['site.meta.agentBolt']({ product: PRODUCT_NAME }),
  },
  [agent('lovable')]: {
    title: () => m['site.meta.agentLovableTitle'](),
    description: () => m['site.meta.agentLovable'](),
  },
  [agent('replit')]: {
    title: () => m['site.meta.agentReplitTitle'](),
    description: () => m['site.meta.agentReplit']({ product: PRODUCT_NAME }),
  },
}

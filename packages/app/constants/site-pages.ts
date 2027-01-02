import { DOCS_MOVE_HEADS } from '@/constants/docs-move-heads'
import { SITE_AGENT_CLIENT_LOADERS } from '@/constants/site-agent-client-loaders'
import { SITE_CHANGELOG_TRACK_LINKS } from '@/constants/site-changelog-sets'
import { siteMigratePath } from '@/constants/site-migrate-links'
import {
  SITE_AMAZON_SES_PATH,
  SITE_CLOUDFLARE_PATH,
  SITE_ENGINE_PATH,
  SITE_OPEN_EMAIL_PATH,
  SITE_PLATFORM_PATH,
} from '@/constants/site-sending'
import { SITE_TOOL_IDS, siteToolPath } from '@/constants/site-tools'
import type {
  SiteMethodsProps,
  SitePageLoader,
  SiteSamplesProps,
} from '@/types/interfaces/site'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { lazyPart } from '@repo/ui/lib/lazy-chunk'
import type { ComponentType, LazyExoticComponent } from 'react'

export const SITE_MIGRATE_SOURCE: string = 'resend'

export const SITE_CLIENT_MENU: string = 'ai'

const feature = (slug: string): string => fillPath(APP_PATHS.FEATURE, { feature: slug })

export const SITE_SAMPLES_VIEW: LazyExoticComponent<ComponentType<SiteSamplesProps>> = lazyPart(() =>
  import('@/components/site/site-samples-view').then((module) => ({
    default: module.SiteSamplesView,
  })),
)

export const SITE_METHODS_VIEW: LazyExoticComponent<ComponentType<SiteMethodsProps>> = lazyPart(() =>
  import('@/components/site/site-methods-view').then((module) => ({
    default: module.SiteMethodsView,
  })),
)

export const SITE_CHANGELOG_LOADER: SitePageLoader = () =>
  import('@/components/site/pages/site-changelog').then((module) => ({
    default: module.SiteChangelog,
  }))

export const SITE_PAGE_LOADERS: Record<string, SitePageLoader> = {
  [APP_PATHS.FEATURES]: () =>
    import('@/components/site/pages/site-features').then((module) => ({ default: module.SiteFeatures })),
  [feature('email-api')]: () =>
    import('@/components/site/pages/site-email-api').then((module) => ({ default: module.SiteEmailApi })),
  [feature('templates')]: () =>
    import('@/components/site/pages/site-templates').then((module) => ({ default: module.SiteTemplates })),
  [feature('inbound')]: () =>
    import('@/components/site/pages/site-inbound').then((module) => ({ default: module.SiteInbound })),
  [feature('inboxes')]: () =>
    import('@/components/site/pages/site-inboxes').then((module) => ({ default: module.SiteInboxes })),
  [feature('webhooks')]: () =>
    import('@/components/site/pages/site-webhooks').then((module) => ({ default: module.SiteWebhooks })),
  [feature('smtp')]: () =>
    import('@/components/site/pages/site-smtp').then((module) => ({ default: module.SiteSmtp })),
  [feature('broadcasts')]: () =>
    import('@/components/site/pages/site-broadcasts').then((module) => ({ default: module.SiteBroadcasts })),
  [feature('audiences')]: () =>
    import('@/components/site/pages/site-audiences').then((module) => ({ default: module.SiteAudiences })),
  [feature('automations')]: () =>
    import('@/components/site/pages/site-automations').then((module) => ({ default: module.SiteAutomations })),
  [feature('suppressions')]: () =>
    import('@/components/site/pages/site-suppressions').then((module) => ({ default: module.SiteSuppressions })),
  [feature('cli')]: () =>
    import('@/components/site/pages/site-cli').then((module) => ({ default: module.SiteCli })),
  [feature('domains')]: () =>
    import('@/components/site/pages/site-domains').then((module) => ({ default: module.SiteDomains })),
  [feature('api-keys')]: () =>
    import('@/components/site/pages/site-api-keys').then((module) => ({ default: module.SiteApiKeys })),
  [feature('metrics')]: () =>
    import('@/components/site/pages/site-metrics').then((module) => ({ default: module.SiteMetrics })),
  [feature('logs')]: () =>
    import('@/components/site/pages/site-logs').then((module) => ({ default: module.SiteLogs })),
  [feature('ask-anything')]: () =>
    import('@/components/site/pages/site-ask').then((module) => ({ default: module.SiteAsk })),
  [APP_PATHS.SELF_HOST]: () =>
    import('@/components/site/pages/site-self-host').then((module) => ({ default: module.SiteSelfHost })),
  [SITE_PLATFORM_PATH]: () =>
    import('@/components/site/pages/site-platform').then((module) => ({ default: module.SitePlatform })),
  [SITE_ENGINE_PATH]: () =>
    import('@/components/site/pages/site-engine').then((module) => ({ default: module.SiteEngine })),
  [SITE_OPEN_EMAIL_PATH]: () =>
    import('@/components/site/pages/site-open-email').then((module) => ({
      default: module.SiteOpenEmail,
    })),
  [SITE_CLOUDFLARE_PATH]: () =>
    import('@/components/site/pages/site-cloudflare').then((module) => ({
      default: module.SiteCloudflare,
    })),
  [SITE_AMAZON_SES_PATH]: () =>
    import('@/components/site/pages/site-amazon-ses').then((module) => ({
      default: module.SiteAmazonSes,
    })),
  [APP_PATHS.SENDING_ENGINE]: () =>
    import('@/components/site/pages/site-way-engine').then((module) => ({
      default: module.SiteWayEngine,
    })),
  [APP_PATHS.SENDING_PLATFORM]: () =>
    import('@/components/site/pages/site-way-platform').then((module) => ({
      default: module.SiteWayPlatform,
    })),
  [APP_PATHS.SENDING_OPEN_EMAIL]: () =>
    import('@/components/site/pages/site-way-open-email').then((module) => ({
      default: module.SiteWayOpenEmail,
    })),
  [APP_PATHS.SENDING_CLOUDFLARE]: () =>
    import('@/components/site/pages/site-way-cloudflare').then((module) => ({
      default: module.SiteWayCloudflare,
    })),
  [APP_PATHS.SENDING_AMAZON_SES]: () =>
    import('@/components/site/pages/site-way-amazon-ses').then((module) => ({
      default: module.SiteWayAmazonSes,
    })),
  [APP_PATHS.HOSTING_CHOICE]: () =>
    import('@/components/site/pages/site-hosting-choice').then((module) => ({
      default: module.SiteHostingChoice,
    })),
  [APP_PATHS.REACT_EMAIL]: () =>
    import('@/components/site/pages/site-react-email').then((module) => ({
      default: module.SiteReactEmail,
    })),
  [APP_PATHS.TOOLS]: () =>
    import('@/components/site/pages/site-tools').then((module) => ({ default: module.SiteTools })),
  [siteToolPath(SITE_TOOL_IDS.BOUNCE_DECODER)]: () =>
    import('@/components/site/pages/site-tool-bounce-decoder').then((module) => ({
      default: module.SiteToolBounceDecoder,
    })),
  [siteToolPath(SITE_TOOL_IDS.DNS_RECORD_HELPER)]: () =>
    import('@/components/site/pages/site-tool-dns-record-helper').then((module) => ({
      default: module.SiteToolDnsRecordHelper,
    })),
  [siteToolPath(SITE_TOOL_IDS.DMARC_REPORT_VIEWER)]: () =>
    import('@/components/site/pages/site-tool-dmarc-report-viewer').then((module) => ({
      default: module.SiteToolDmarcReportViewer,
    })),
  [siteToolPath(SITE_TOOL_IDS.DKIM_KEY_GENERATOR)]: () =>
    import('@/components/site/pages/site-tool-dkim-key-generator').then((module) => ({
      default: module.SiteToolDkimKeyGenerator,
    })),
  [siteToolPath(SITE_TOOL_IDS.HTML_EMAIL_CHECKER)]: () =>
    import('@/components/site/pages/site-tool-html-email-checker').then((module) => ({
      default: module.SiteToolHtmlEmailChecker,
    })),
  [siteToolPath(SITE_TOOL_IDS.EML_VIEWER)]: () =>
    import('@/components/site/pages/site-tool-eml-viewer').then((module) => ({
      default: module.SiteToolEmlViewer,
    })),
  [siteToolPath(SITE_TOOL_IDS.WEBHOOK_SIGNATURE_CHECKER)]: () =>
    import('@/components/site/pages/site-tool-webhook-signature-checker').then((module) => ({
      default: module.SiteToolWebhookSignatureChecker,
    })),
  [siteToolPath(SITE_TOOL_IDS.SES_COST_CALCULATOR)]: () =>
    import('@/components/site/pages/site-tool-ses-cost-calculator').then((module) => ({
      default: module.SiteToolSesCostCalculator,
    })),
  [APP_PATHS.AGENTS]: () =>
    import('@/components/site/pages/site-agents').then((module) => ({ default: module.SiteAgents })),
  [APP_PATHS.DEVELOPERS]: () =>
    import('@/components/site/pages/site-developers').then((module) => ({
      default: module.SiteDevelopers,
    })),
  [APP_PATHS.MARKETING]: () =>
    import('@/components/site/pages/site-marketing').then((module) => ({
      default: module.SiteMarketing,
    })),
  [APP_PATHS.TRANSACTIONAL]: () =>
    import('@/components/site/pages/site-transactional').then((module) => ({
      default: module.SiteTransactional,
    })),
  [APP_PATHS.ABOUT]: () =>
    import('@/components/site/pages/site-about').then((module) => ({ default: module.SiteAbout })),
  [APP_PATHS.CONTACT]: () =>
    import('@/components/site/pages/site-contact').then((module) => ({ default: module.SiteContact })),
  [APP_PATHS.SECURITY]: () =>
    import('@/components/site/pages/site-security').then((module) => ({ default: module.SiteSecurity })),
  [APP_PATHS.CONTRIBUTE]: () =>
    import('@/components/site/pages/site-contribute').then((module) => ({
      default: module.SiteContribute,
    })),
  [APP_PATHS.SUPPORT]: () =>
    import('@/components/site/pages/site-support').then((module) => ({ default: module.SiteSupport })),
  [APP_PATHS.MIGRATE]: () =>
    import('@/components/site/pages/site-moves').then((module) => ({ default: module.SiteMoves })),
  [siteMigratePath(SITE_MIGRATE_SOURCE)]: () =>
    import('@/components/site/pages/site-migrate').then((module) => ({ default: module.SiteMigrate })),
  [siteMigratePath(DOCS_MOVE_HEADS.SENDGRID.slug)]: () =>
    import('@/components/site/pages/site-move-sendgrid').then((module) => ({
      default: module.SiteMoveSendgrid,
    })),
  [siteMigratePath(DOCS_MOVE_HEADS.MAILGUN.slug)]: () =>
    import('@/components/site/pages/site-move-mailgun').then((module) => ({
      default: module.SiteMoveMailgun,
    })),
  [siteMigratePath(DOCS_MOVE_HEADS.POSTMARK.slug)]: () =>
    import('@/components/site/pages/site-move-postmark').then((module) => ({
      default: module.SiteMovePostmark,
    })),
  [siteMigratePath(DOCS_MOVE_HEADS.MAILCHIMP.slug)]: () =>
    import('@/components/site/pages/site-move-mailchimp').then((module) => ({
      default: module.SiteMoveMailchimp,
    })),
  [siteMigratePath(DOCS_MOVE_HEADS.CUSTOMER_IO.slug)]: () =>
    import('@/components/site/pages/site-move-customer-io').then((module) => ({
      default: module.SiteMoveCustomerIo,
    })),
  [APP_PATHS.CHANGELOG]: SITE_CHANGELOG_LOADER,
  ...Object.fromEntries(
    SITE_CHANGELOG_TRACK_LINKS.flatMap((link) => (link.to ? [[link.to, SITE_CHANGELOG_LOADER]] : [])),
  ),
  [APP_PATHS.TERMS]: () =>
    import('@/components/site/pages/site-terms').then((module) => ({ default: module.SiteTerms })),
  [APP_PATHS.PRIVACY]: () =>
    import('@/components/site/pages/site-privacy').then((module) => ({ default: module.SitePrivacy })),
  [APP_PATHS.ACCESSIBILITY]: () =>
    import('@/components/site/pages/site-accessibility').then((module) => ({
      default: module.SiteAccessibility,
    })),
  ...SITE_AGENT_CLIENT_LOADERS,
}

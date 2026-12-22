import { DOCS_MOVE_HEADS } from '@/constants/docs-move-heads'
import { HOMEPAGE_SITE_MENUS } from '@/constants/homepage-site'
import { SITE_CHANGELOG_TRACK_LINKS } from '@/constants/site-changelog-sets'
import { siteMigratePath } from '@/constants/site-migrate-links'
import {
  SITE_CLOUDFLARE_PATH,
  SITE_ENGINE_PATH,
  SITE_OPEN_EMAIL_PATH,
} from '@/constants/site-sending'
import type {
  SiteMethodsProps,
  SitePageLoader,
  SitePageView,
  SiteSamplesProps,
} from '@/types/interfaces/site'
import { APP_SLUG } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { lazy } from 'react'
import type { ComponentType, LazyExoticComponent } from 'react'

export const SITE_MIGRATE_SOURCE: string = 'resend'

export const SITE_CLIENT_MENU: string = 'ai'

const feature = (slug: string): string => fillPath(APP_PATHS.FEATURE, { feature: slug })

export const SITE_SAMPLES_VIEW: LazyExoticComponent<ComponentType<SiteSamplesProps>> = lazy(() =>
  import('@/components/site/site-samples-view').then((module) => ({
    default: module.SiteSamplesView,
  })),
)

export const SITE_METHODS_VIEW: LazyExoticComponent<ComponentType<SiteMethodsProps>> = lazy(() =>
  import('@/components/site/site-methods-view').then((module) => ({
    default: module.SiteMethodsView,
  })),
)

export const SITE_CLIENT_LOADER: SitePageLoader = () =>
  import('@/components/site/pages/site-agent-client').then((module) => ({
    default: module.SiteAgentClient,
  }))

export const SITE_CHANGELOG_LOADER: SitePageLoader = () =>
  import('@/components/site/pages/site-changelog').then((module) => ({
    default: module.SiteChangelog,
  }))

export const SITE_CLIENT_PATHS: string[] = HOMEPAGE_SITE_MENUS.filter(
  (menu) => menu.id === SITE_CLIENT_MENU,
)
  .flatMap((menu) => menu.groups.flatMap((group) => group.links))
  .flatMap((link) => (link.to ? [link.to] : []))

export const SITE_PAGE_LOADERS: Record<string, SitePageLoader> = {
  [APP_PATHS.FEATURES]: () =>
    import('@/components/site/pages/site-features').then((module) => ({ default: module.SiteFeatures })),
  [feature('email-api')]: () =>
    import('@/components/site/pages/site-email-api').then((module) => ({ default: module.SiteEmailApi })),
  [feature('templates')]: () =>
    import('@/components/site/pages/site-templates').then((module) => ({ default: module.SiteTemplates })),
  [feature('inbound')]: () =>
    import('@/components/site/pages/site-inbound').then((module) => ({ default: module.SiteInbound })),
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
  [fillPath(APP_PATHS.PROVIDER, { provider: APP_SLUG })]: () =>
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
  [APP_PATHS.HOSTING_CHOICE]: () =>
    import('@/components/site/pages/site-hosting-choice').then((module) => ({
      default: module.SiteHostingChoice,
    })),
  [APP_PATHS.REACT_EMAIL]: () =>
    import('@/components/site/pages/site-react-email').then((module) => ({
      default: module.SiteReactEmail,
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
  ...Object.fromEntries(SITE_CLIENT_PATHS.map((path) => [path, SITE_CLIENT_LOADER])),
}

const sharedViews = (loaders: Record<string, SitePageLoader>): Record<string, SitePageView> => {
  const made = new Map<SitePageLoader, SitePageView>()
  return Object.fromEntries(
    Object.entries(loaders).map(([path, load]) => {
      const view = made.get(load) ?? lazy(load)
      made.set(load, view)
      return [path, view]
    }),
  )
}

export const SITE_PAGE_VIEWS: Record<string, SitePageView> = sharedViews(SITE_PAGE_LOADERS)

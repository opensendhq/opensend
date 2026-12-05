import { HOMEPAGE_SITE_MENUS } from '@/constants/homepage-site'
import type {
  SiteMethodsProps,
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

export const SITE_CLIENT_VIEW: SitePageView = lazy(() =>
  import('@/components/site/pages/site-agent-client').then((module) => ({
    default: module.SiteAgentClient,
  })),
)

export const SITE_CLIENT_PATHS: string[] = HOMEPAGE_SITE_MENUS.filter(
  (menu) => menu.id === SITE_CLIENT_MENU,
)
  .flatMap((menu) => menu.groups.flatMap((group) => group.links))
  .flatMap((link) => (link.to ? [link.to] : []))

export const SITE_PAGE_VIEWS: Record<string, SitePageView> = {
  [APP_PATHS.FEATURES]: lazy(() =>
    import('@/components/site/pages/site-features').then((module) => ({ default: module.SiteFeatures })),
  ),
  [feature('email-api')]: lazy(() =>
    import('@/components/site/pages/site-email-api').then((module) => ({ default: module.SiteEmailApi })),
  ),
  [feature('templates')]: lazy(() =>
    import('@/components/site/pages/site-templates').then((module) => ({ default: module.SiteTemplates })),
  ),
  [feature('inbound')]: lazy(() =>
    import('@/components/site/pages/site-inbound').then((module) => ({ default: module.SiteInbound })),
  ),
  [feature('webhooks')]: lazy(() =>
    import('@/components/site/pages/site-webhooks').then((module) => ({ default: module.SiteWebhooks })),
  ),
  [feature('smtp')]: lazy(() =>
    import('@/components/site/pages/site-smtp').then((module) => ({ default: module.SiteSmtp })),
  ),
  [feature('broadcasts')]: lazy(() =>
    import('@/components/site/pages/site-broadcasts').then((module) => ({ default: module.SiteBroadcasts })),
  ),
  [feature('audiences')]: lazy(() =>
    import('@/components/site/pages/site-audiences').then((module) => ({ default: module.SiteAudiences })),
  ),
  [feature('automations')]: lazy(() =>
    import('@/components/site/pages/site-automations').then((module) => ({ default: module.SiteAutomations })),
  ),
  [feature('suppressions')]: lazy(() =>
    import('@/components/site/pages/site-suppressions').then((module) => ({ default: module.SiteSuppressions })),
  ),
  [feature('domains')]: lazy(() =>
    import('@/components/site/pages/site-domains').then((module) => ({ default: module.SiteDomains })),
  ),
  [feature('api-keys')]: lazy(() =>
    import('@/components/site/pages/site-api-keys').then((module) => ({ default: module.SiteApiKeys })),
  ),
  [feature('metrics')]: lazy(() =>
    import('@/components/site/pages/site-metrics').then((module) => ({ default: module.SiteMetrics })),
  ),
  [feature('logs')]: lazy(() =>
    import('@/components/site/pages/site-logs').then((module) => ({ default: module.SiteLogs })),
  ),
  [feature('ask-anything')]: lazy(() =>
    import('@/components/site/pages/site-ask').then((module) => ({ default: module.SiteAsk })),
  ),
  [APP_PATHS.SELF_HOST]: lazy(() =>
    import('@/components/site/pages/site-self-host').then((module) => ({ default: module.SiteSelfHost })),
  ),
  [fillPath(APP_PATHS.PROVIDER, { provider: APP_SLUG })]: lazy(() =>
    import('@/components/site/pages/site-platform').then((module) => ({ default: module.SitePlatform })),
  ),
  [APP_PATHS.REACT_EMAIL]: lazy(() =>
    import('@/components/site/pages/site-react-email').then((module) => ({
      default: module.SiteReactEmail,
    })),
  ),
  [APP_PATHS.AGENTS]: lazy(() =>
    import('@/components/site/pages/site-agents').then((module) => ({ default: module.SiteAgents })),
  ),
  [APP_PATHS.ABOUT]: lazy(() =>
    import('@/components/site/pages/site-about').then((module) => ({ default: module.SiteAbout })),
  ),
  [APP_PATHS.CONTACT]: lazy(() =>
    import('@/components/site/pages/site-contact').then((module) => ({ default: module.SiteContact })),
  ),
  [APP_PATHS.SECURITY]: lazy(() =>
    import('@/components/site/pages/site-security').then((module) => ({ default: module.SiteSecurity })),
  ),
  [APP_PATHS.SUPPORT]: lazy(() =>
    import('@/components/site/pages/site-support').then((module) => ({ default: module.SiteSupport })),
  ),
  [APP_PATHS.STATUS]: lazy(() =>
    import('@/components/site/pages/site-status').then((module) => ({ default: module.SiteStatus })),
  ),
  [fillPath(APP_PATHS.MIGRATE_PROVIDER, { provider: SITE_MIGRATE_SOURCE })]: lazy(() =>
    import('@/components/site/pages/site-migrate').then((module) => ({ default: module.SiteMigrate })),
  ),
  [APP_PATHS.CHANGELOG]: lazy(() =>
    import('@/components/site/pages/site-changelog').then((module) => ({ default: module.SiteChangelog })),
  ),
  [APP_PATHS.TERMS]: lazy(() =>
    import('@/components/site/pages/site-terms').then((module) => ({ default: module.SiteTerms })),
  ),
  [APP_PATHS.PRIVACY]: lazy(() =>
    import('@/components/site/pages/site-privacy').then((module) => ({ default: module.SitePrivacy })),
  ),
  ...Object.fromEntries(SITE_CLIENT_PATHS.map((path) => [path, SITE_CLIENT_VIEW])),
}

import { HOMEPAGE_PRODUCT_VIEWS } from '@/constants/homepage-product'
import type { HomepageFigure } from '@/types/types/homepage'
import type { HomepageProductView } from '@/types/types/homepage-product'
import { lazyPart } from '@repo/ui/lib/lazy-chunk'

export const HOMEPAGE_HOOKS_FIGURE: HomepageFigure = lazyPart(() =>
  import('@/components/site/pages/site-webhooks-attempts').then((module) => ({
    default: module.SiteWebhooksAttempts,
  })),
)

export const HOMEPAGE_SANDBOX_FIGURE: HomepageFigure = lazyPart(() =>
  import('@/components/homepage/homepage-sandbox').then((module) => ({
    default: module.HomepageSandbox,
  })),
)

export const HOMEPAGE_INBOX_THREADS_FIGURE: HomepageFigure = lazyPart(() =>
  import('@/components/site/pages/site-inboxes-live').then((module) => ({
    default: module.SiteInboxesLive,
  })),
)

export const HOMEPAGE_INBOX_DRAFT_FIGURE: HomepageFigure = lazyPart(() =>
  import('@/components/site/pages/site-inboxes-draft').then((module) => ({
    default: module.SiteInboxesDraft,
  })),
)

export const HOMEPAGE_TEMPLATES_FIGURE: HomepageFigure = lazyPart(() =>
  import('@/components/homepage/homepage-template-gallery').then((module) => ({
    default: module.HomepageTemplateGallery,
  })),
)

export const HOMEPAGE_PRODUCT_FIGURES: Record<HomepageProductView, HomepageFigure> = {
  [HOMEPAGE_PRODUCT_VIEWS.EDITOR]: lazyPart(() =>
    import('@/components/homepage/homepage-editor').then((module) => ({
      default: module.HomepageEditor,
    })),
  ),
  [HOMEPAGE_PRODUCT_VIEWS.AUTOMATIONS]: lazyPart(() =>
    import('@/components/homepage/homepage-product-automations').then((module) => ({
      default: module.HomepageProductAutomations,
    })),
  ),
  [HOMEPAGE_PRODUCT_VIEWS.BROADCASTS]: lazyPart(() =>
    import('@/components/homepage/homepage-product-broadcasts').then((module) => ({
      default: module.HomepageProductBroadcasts,
    })),
  ),
  [HOMEPAGE_PRODUCT_VIEWS.METRICS]: lazyPart(() =>
    import('@/components/homepage/homepage-product-metrics').then((module) => ({
      default: module.HomepageProductMetrics,
    })),
  ),
  [HOMEPAGE_PRODUCT_VIEWS.ASSISTANT]: lazyPart(() =>
    import('@/components/homepage/homepage-product-assistant').then((module) => ({
      default: module.HomepageProductAssistant,
    })),
  ),
}

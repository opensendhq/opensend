import { HomepageMarkAmazonSes } from '@/components/homepage/homepage-mark-amazon-ses'
import { HomepageMarkCloudflare } from '@/components/homepage/homepage-mark-cloudflare'
import { HomepageMarkEngine } from '@/components/homepage/homepage-mark-engine'
import { HomepageMarkOpenEmail } from '@/components/homepage/homepage-mark-open-email'
import { HomepageMarkPlatform } from '@/components/homepage/homepage-mark-platform'
import { AMAZON_SES_NAME } from '@repo/api/constants/amazon-ses-names'
import { CLOUDFLARE_EMAIL_NAME } from '@repo/api/constants/cloudflare-names'
import { HOMEPAGE_LINK_NOTE_LABELS, HOMEPAGE_LINK_NOTES } from '@/constants/homepage-link-notes'
import { siteServerFresh, siteServerHas } from '@/constants/site-changelog-npm'
import {
  SITE_SERVER_AMAZON_SES_VERSION,
  SITE_SERVER_CLOUDFLARE_VERSION,
  SITE_SERVER_ENGINE_VERSION,
  SITE_SERVER_EVEN_WAYS_VERSION,
  SITE_SERVER_FIRST_VERSION,
  SITE_SERVER_OPEN_EMAIL_VERSION,
} from '@/constants/site-server-versions'
import type { SiteSendingWay, SiteSendingWayIds } from '@/types/interfaces/site-sending'
import type { HomepageLinkNote } from '@/types/types/homepage'
import type { SiteSendingWayId } from '@/types/types/site-sending'
import type { FeatureTone } from '@repo/ui/types/types/tones'
import { APP_NAME, APP_SLUG } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { fillPath } from '@repo/api/constants/paths'
import { PRODUCT_ENGINE_NAME } from '@repo/api/constants/product-config'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'

export const SITE_SENDING_WAY_IDS: SiteSendingWayIds = {
  ENGINE: 'engine',
  PLATFORM: 'platform',
  OPENEMAIL: 'openemail',
  CLOUDFLARE: 'cloudflare',
  AMAZON_SES: 'amazon-ses',
}

export const SITE_ENGINE_PATH: string = fillPath(APP_PATHS.PROVIDER, {
  provider: SITE_SENDING_WAY_IDS.ENGINE,
})

export const SITE_PLATFORM_PATH: string = fillPath(APP_PATHS.PROVIDER, { provider: APP_SLUG })

export const SITE_OPEN_EMAIL_PATH: string = fillPath(APP_PATHS.PROVIDER, {
  provider: DASHBOARD_SERVER_SENDINGS.OPENEMAIL,
})

export const SITE_CLOUDFLARE_PATH: string = fillPath(APP_PATHS.PROVIDER, {
  provider: SITE_SENDING_WAY_IDS.CLOUDFLARE,
})

export const SITE_AMAZON_SES_PATH: string = fillPath(APP_PATHS.PROVIDER, {
  provider: SITE_SENDING_WAY_IDS.AMAZON_SES,
})

export const SITE_SENDING_WAYS: SiteSendingWay[] = [
  {
    id: SITE_SENDING_WAY_IDS.ENGINE,
    name: () => PRODUCT_ENGINE_NAME,
    title: () => m['homepage.selfHost.engineTitle']({ engine: PRODUCT_ENGINE_NAME }),
    line: () => m['homepage.selfHost.engineLine']({ platform: APP_NAME }),
    lede: () => m['homepage.pages.engineLede']({ platform: APP_NAME }),
    menuLine: () => m['homepage.menu.engineLine']({ platform: APP_NAME }),
    icon: HomepageMarkEngine,
    since: SITE_SERVER_ENGINE_VERSION,
    tone: FEATURE_TONES.BLUE,
    to: APP_PATHS.SENDING_ENGINE,
    setup: SITE_ENGINE_PATH,
    setupLede: () => m['homepage.pages.engineSetupLede'](),
    link: () => m['site.selfHost.wayEngineLink'](),
  },
  {
    id: SITE_SENDING_WAY_IDS.PLATFORM,
    name: () => APP_NAME,
    title: () => m['homepage.selfHost.withPlatformTitle']({ platform: APP_NAME }),
    line: () => m['homepage.selfHost.withPlatformLine']({ platform: APP_NAME }),
    lede: () => m['homepage.pages.platformLede'](),
    menuLine: () => m['homepage.menu.platformLine'](),
    icon: HomepageMarkPlatform,
    since: SITE_SERVER_FIRST_VERSION,
    tone: FEATURE_TONES.PLATFORM,
    to: APP_PATHS.SENDING_PLATFORM,
    setup: SITE_PLATFORM_PATH,
    setupLede: () => m['homepage.pages.platformSetupLede'](),
  },
  {
    id: SITE_SENDING_WAY_IDS.OPENEMAIL,
    name: () => OPEN_EMAIL_NAME,
    title: () => m['homepage.selfHost.withPlatformTitle']({ platform: OPEN_EMAIL_NAME }),
    line: () =>
      siteServerHas(SITE_SERVER_EVEN_WAYS_VERSION)
        ? m['homepage.selfHost.openEmailBothLine']({ name: OPEN_EMAIL_NAME })
        : m['homepage.selfHost.openEmailLine']({ name: OPEN_EMAIL_NAME }),
    lede: () => m['homepage.pages.openEmailLede'](),
    menuLine: () => m['homepage.menu.openEmailLine'](),
    icon: HomepageMarkOpenEmail,
    since: SITE_SERVER_OPEN_EMAIL_VERSION,
    tone: FEATURE_TONES.VIOLET,
    to: APP_PATHS.SENDING_OPEN_EMAIL,
    setup: SITE_OPEN_EMAIL_PATH,
    setupLede: () => m['homepage.pages.openEmailSetupLede'](),
  },
  {
    id: SITE_SENDING_WAY_IDS.CLOUDFLARE,
    name: () => CLOUDFLARE_EMAIL_NAME,
    title: () =>
      m['homepage.selfHost.withPlatformTitle']({ platform: CLOUDFLARE_EMAIL_NAME }),
    line: () => m['homepage.selfHost.cloudflareLine'](),
    lede: () => m['homepage.pages.cloudflareLede'](),
    menuLine: () => m['homepage.menu.cloudflareLine'](),
    icon: HomepageMarkCloudflare,
    since: SITE_SERVER_CLOUDFLARE_VERSION,
    tone: FEATURE_TONES.CLOUDFLARE,
    to: APP_PATHS.SENDING_CLOUDFLARE,
    setup: SITE_CLOUDFLARE_PATH,
    setupLede: () => m['homepage.pages.cloudflareSetupLede'](),
  },
  {
    id: SITE_SENDING_WAY_IDS.AMAZON_SES,
    name: () => AMAZON_SES_NAME,
    title: () => m['homepage.selfHost.withPlatformTitle']({ platform: AMAZON_SES_NAME }),
    line: () => m['homepage.selfHost.amazonSesLine'](),
    lede: () => m['homepage.pages.amazonSesLede'](),
    menuLine: () => m['homepage.menu.amazonSesLine'](),
    icon: HomepageMarkAmazonSes,
    since: SITE_SERVER_AMAZON_SES_VERSION,
    tone: FEATURE_TONES.AMAZON_SES,
    to: APP_PATHS.SENDING_AMAZON_SES,
    setup: SITE_AMAZON_SES_PATH,
    setupLede: () => m['homepage.pages.amazonSesSetupLede'](),
  },
]

export const siteSendingWayOut = ({ since }: SiteSendingWay): boolean => siteServerHas(since)

export const siteSendingWayNote = (way: SiteSendingWay): HomepageLinkNote | undefined => {
  if (!siteSendingWayOut(way)) return HOMEPAGE_LINK_NOTES.SOON
  if (way.id === SITE_SENDING_WAY_IDS.ENGINE) return HOMEPAGE_LINK_NOTES.DEFAULT
  return siteServerFresh(way.since) ? HOMEPAGE_LINK_NOTES.NEW : undefined
}

export const siteSendingNoteOf = (id: SiteSendingWayId): HomepageLinkNote | undefined => {
  const way = siteSendingWayOf(id)
  return way ? siteSendingWayNote(way) : undefined
}

export const siteSendingWayOf = (id: SiteSendingWayId): SiteSendingWay | undefined =>
  SITE_SENDING_WAYS.find((entry) => entry.id === id)

export const siteSendingToneOf = (id: SiteSendingWayId): FeatureTone => {
  const way = siteSendingWayOf(id)
  return way && siteSendingWayOut(way) ? way.tone : FEATURE_TONES.NEUTRAL
}

export const siteSendingWayLink = (way: SiteSendingWay): string => {
  if (way.link) return way.link()

  return m['site.selfHost.wayPlatformLink']({ platform: way.name() })
}

export const siteSendingWayLabel = (way: SiteSendingWay): string => {
  const note = siteSendingWayNote(way)
  if (note === HOMEPAGE_LINK_NOTES.NEW) return m['site.selfHost.wayNew']({ version: way.since })

  return note
    ? HOMEPAGE_LINK_NOTE_LABELS[note]()
    : m['site.selfHost.waySince']({ version: way.since })
}

import { HomepageMarkCloudflare } from '@/components/homepage/homepage-mark-cloudflare'
import { HomepageMarkOpenEmail } from '@/components/homepage/homepage-mark-open-email'
import { HomepageMarkPlatform } from '@/components/homepage/homepage-mark-platform'
import { DASHBOARD_SERVER_CLOUDFLARE_NAME } from '@/constants/dashboard-server'
import { siteServerHas } from '@/constants/site-changelog-npm'
import {
  SITE_SERVER_ENGINE_VERSION,
  SITE_SERVER_FIRST_VERSION,
  SITE_SERVER_OPEN_EMAIL_VERSION,
} from '@/constants/site-changelog-server'
import type { SiteSendingWay, SiteSendingWayIds } from '@/types/interfaces/site-sending'
import { Engine } from '@phosphor-icons/react'
import { APP_NAME, APP_SLUG } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { DASHBOARD_SERVER_SENDINGS } from '@repo/api/constants/dashboard-host'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'

export const SITE_SENDING_WAY_IDS: SiteSendingWayIds = {
  PLATFORM: 'platform',
  ENGINE: 'engine',
  OPENEMAIL: 'openemail',
  CLOUDFLARE: 'cloudflare',
}

export const SITE_ENGINE_PATH: string = fillPath(APP_PATHS.PROVIDER, {
  provider: SITE_SENDING_WAY_IDS.ENGINE,
})

export const SITE_OPEN_EMAIL_PATH: string = fillPath(APP_PATHS.PROVIDER, {
  provider: DASHBOARD_SERVER_SENDINGS.OPENEMAIL,
})

export const SITE_CLOUDFLARE_PATH: string = fillPath(APP_PATHS.PROVIDER, {
  provider: SITE_SENDING_WAY_IDS.CLOUDFLARE,
})

export const SITE_SENDING_WAYS: SiteSendingWay[] = [
  {
    id: SITE_SENDING_WAY_IDS.PLATFORM,
    name: () => APP_NAME,
    title: () => m['homepage.selfHost.withPlatformTitle']({ platform: APP_NAME }),
    line: () => m['homepage.selfHost.withPlatformLine']({ platform: APP_NAME }),
    lede: () => m['homepage.pages.platformLede'](),
    menuLine: () => m['homepage.menu.platformLine'](),
    icon: HomepageMarkPlatform,
    since: SITE_SERVER_FIRST_VERSION,
    to: fillPath(APP_PATHS.PROVIDER, { provider: APP_SLUG }),
  },
  {
    id: SITE_SENDING_WAY_IDS.ENGINE,
    name: () => m['homepage.pages.engineTitle'](),
    title: () => m['homepage.selfHost.engineTitle'](),
    line: () => m['homepage.selfHost.engineLine']({ platform: APP_NAME }),
    lede: () => m['homepage.pages.engineLede']({ platform: APP_NAME }),
    menuLine: () => m['homepage.menu.engineLine'](),
    icon: Engine,
    since: SITE_SERVER_ENGINE_VERSION,
    to: SITE_ENGINE_PATH,
    link: () => m['site.selfHost.wayEngineLink'](),
  },
  {
    id: SITE_SENDING_WAY_IDS.OPENEMAIL,
    name: () => OPEN_EMAIL_NAME,
    title: () => m['homepage.selfHost.withPlatformTitle']({ platform: OPEN_EMAIL_NAME }),
    line: () => m['homepage.selfHost.openEmailLine']({ name: OPEN_EMAIL_NAME }),
    lede: () => m['homepage.pages.openEmailLede'](),
    menuLine: () => m['homepage.menu.openEmailLine'](),
    icon: HomepageMarkOpenEmail,
    since: SITE_SERVER_OPEN_EMAIL_VERSION,
    to: SITE_OPEN_EMAIL_PATH,
  },
  {
    id: SITE_SENDING_WAY_IDS.CLOUDFLARE,
    name: () => DASHBOARD_SERVER_CLOUDFLARE_NAME,
    title: () =>
      m['homepage.selfHost.withPlatformTitle']({ platform: DASHBOARD_SERVER_CLOUDFLARE_NAME }),
    line: () => m['homepage.selfHost.cloudflareLine'](),
    lede: () => m['homepage.pages.cloudflareLede'](),
    menuLine: () => m['homepage.menu.cloudflareLine'](),
    icon: HomepageMarkCloudflare,
    to: SITE_CLOUDFLARE_PATH,
  },
]

export const siteSendingWayOut = ({ since }: SiteSendingWay): boolean =>
  since !== undefined && siteServerHas(since)

export const siteSendingWayLink = (way: SiteSendingWay): string => {
  if (way.link) return way.link()

  return siteSendingWayOut(way)
    ? m['site.selfHost.wayPlatformLink']({ platform: way.name() })
    : m['site.selfHost.waySoonLink']({ platform: way.name() })
}

export const siteSendingWayLabel = ({ since }: SiteSendingWay): string => {
  if (since === undefined || !siteServerHas(since)) return m['homepage.menu.soon']()

  return since === SITE_SERVER_FIRST_VERSION
    ? m['site.selfHost.wayNow']()
    : m['site.selfHost.waySince']({ version: since })
}

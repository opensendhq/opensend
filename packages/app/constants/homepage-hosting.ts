import { HomepageMarkPlatform } from '@/components/homepage/homepage-mark-platform'
import { HOMEPAGE_SIGN_IN_PATH } from '@/constants/homepage'
import { siteEngineOut, siteServerHas } from '@/constants/site-changelog-npm'
import { SITE_SERVER_OPEN_EMAIL_VERSION } from '@/constants/site-changelog-server'
import type {
  HomepageHostingHost,
  HomepageHostingWay,
  HomepageOwnedPart,
  HomepageStartStep,
} from '@/types/interfaces/homepage'
import {
  Cloud,
  FolderSimple,
  Globe,
  HardDrives,
  PaperPlaneTilt,
  TerminalWindow,
  UserCircle,
} from '@phosphor-icons/react'
import { APP_NAME, APP_SLUG } from '@repo/api/constants/app-config'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { OPEN_EMAIL_NAME } from '@repo/api/constants/open-email'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'

export const HOMEPAGE_HOSTING_WAYS: HomepageHostingWay[] = [
  {
    id: 'cloud',
    icon: Cloud,
    title: () => m['homepage.selfHost.wayCloudTitle'](),
    line: () => m['homepage.selfHost.wayCloudLine'](),
    to: HOMEPAGE_SIGN_IN_PATH,
    soon: false,
  },
  {
    id: 'platform',
    icon: HomepageMarkPlatform,
    title: () =>
      (siteServerHas(SITE_SERVER_OPEN_EMAIL_VERSION)
        ? m['homepage.selfHost.wayPlatformTitleOpenEmail']
        : m['homepage.selfHost.wayPlatformTitle'])({
        platform: APP_NAME,
        openEmail: OPEN_EMAIL_NAME,
      }),
    line: () =>
      (siteServerHas(SITE_SERVER_OPEN_EMAIL_VERSION)
        ? m['homepage.selfHost.wayPlatformLineOpenEmail']
        : m['homepage.selfHost.wayPlatformLine'])({
        platform: APP_NAME,
        openEmail: OPEN_EMAIL_NAME,
      }),
    to: fillPath(APP_PATHS.PROVIDER, { provider: APP_SLUG }),
    soon: false,
  },
  {
    id: 'engine',
    icon: HardDrives,
    title: () => m['homepage.selfHost.wayEngineTitle']({ platform: APP_NAME }),
    line: () => m['homepage.selfHost.wayEngineLine']({ platform: APP_NAME }),
    to: APP_PATHS.SELF_HOST,
    soon: !siteEngineOut(),
  },
]

export const HOMEPAGE_HOSTING_HOSTS: HomepageHostingHost[] = [
  { id: 'hetzner', name: 'Hetzner' },
  { id: 'digitalocean', name: 'DigitalOcean' },
]

export const HOMEPAGE_HOSTING_ROW_CLASS: string =
  'hover:bg-background focus-visible:bg-background flex items-start gap-3.5 px-4 py-4 no-underline outline-none transition-hover'

export const HOMEPAGE_HOSTING_CHIP_CLASS: string =
  'inline-flex h-8 items-center gap-2 rounded-md border border-current/25 px-2.5 text-[13px] font-medium'

export const HOMEPAGE_OWNED_PARTS: HomepageOwnedPart[] = [
  { id: 'bun', name: () => 'Bun', note: () => m['homepage.selfHost.ownBun'](), mark: 'bun' },
  {
    id: 'sqlite',
    name: () => 'SQLite',
    note: () => m['homepage.selfHost.ownSqlite'](),
    mark: 'sqlite',
  },
  {
    id: 'files',
    name: () => m['homepage.selfHost.ownFilesName'](),
    note: () => m['homepage.selfHost.ownFiles'](),
    icon: FolderSimple,
  },
  {
    id: 'better-auth',
    name: () => 'Better Auth',
    note: () => m['homepage.selfHost.ownAuth'](),
    mark: 'better-auth',
  },
  {
    id: 'platform',
    name: () => APP_NAME,
    note: () => m['homepage.selfHost.ownSending'](),
    icon: HomepageMarkPlatform,
  },
]

export const HOMEPAGE_START_STEPS: HomepageStartStep[] = [
  {
    id: 'run',
    icon: TerminalWindow,
    title: () => m['homepage.selfHost.startRunTitle'](),
    line: () => m['homepage.selfHost.startRunLine'](),
  },
  {
    id: 'owner',
    icon: UserCircle,
    title: () => m['homepage.selfHost.startOwnerTitle'](),
    line: () => m['homepage.selfHost.startOwnerLine'](),
  },
  {
    id: 'sending',
    icon: Globe,
    title: () => m['homepage.selfHost.startSendingTitle'](),
    line: () => m['homepage.selfHost.startSendingLine']({ platform: APP_NAME }),
  },
  {
    id: 'send',
    icon: PaperPlaneTilt,
    title: () => m['homepage.selfHost.startSendTitle'](),
    line: () => m['homepage.selfHost.startSendLine'](),
  },
]

export const HOMEPAGE_HOSTING_CARD_CLASS: string =
  'bg-card text-foreground rounded-surface shadow-overlay overflow-hidden border'

export const HOMEPAGE_HOSTING_TILE_CLASS: string =
  'bg-background flex size-9 shrink-0 items-center justify-center rounded-lg border'

export const HOMEPAGE_HOSTING_PART_CLASS: string = 'flex items-center gap-3.5 px-4 py-3.5'

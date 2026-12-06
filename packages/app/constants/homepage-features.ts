import { HOMEPAGE_SITE_MENUS } from '@/constants/homepage-site'
import type { HomepageSiteLink } from '@/types/interfaces/homepage'
import { m } from '@repo/messages/paraglide/messages'

export const HOMEPAGE_FEATURE_IDS: string[] = [
  'email-api',
  'migrate',
  'templates',
  'webhooks',
  'inbound',
  'sandbox',
  'broadcasts',
  'audiences',
  'automations',
  'domains',
  'suppressions',
  'smtp',
  'api-keys',
  'metrics',
  'logs',
]

export const HOMEPAGE_FEATURE_TITLES: Record<string, () => string> = {
  sandbox: () => m['homepage.features.testMode'](),
}

export const HOMEPAGE_SITE_LINKS: HomepageSiteLink[] = HOMEPAGE_SITE_MENUS.flatMap((menu) =>
  menu.groups.flatMap((group) => group.links),
)

export const HOMEPAGE_FEATURE_LINKS: HomepageSiteLink[] = HOMEPAGE_FEATURE_IDS.flatMap((id) =>
  HOMEPAGE_SITE_LINKS.filter((link) => link.id === id).slice(0, 1),
)

export const HOMEPAGE_FEATURE_CELL_CLASS: string =
  'group/feature hover:bg-card focus-visible:bg-card flex min-w-0 flex-col px-6 py-9 no-underline outline-none transition-hover sm:px-10 lg:py-11 lg:pl-16 lg:pr-10'

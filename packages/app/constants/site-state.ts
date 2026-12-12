import type { SiteStateLink } from '@/types/interfaces/site'
import { BookOpenText, House, Lifebuoy, Pulse } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { m } from '@repo/messages/paraglide/messages'
import { FEATURE_TONES } from '@repo/ui/constants/tones'
import { STATUS_PAGE_URL } from '@repo/ui/constants/urls'

export const SITE_STATE_NOT_FOUND: string = '404'

export const SITE_STATE_ERROR: string = '500'

export const SITE_STATE_OFFLINE: string = '503'

export const SITE_STATE_LINKS: SiteStateLink[] = [
  {
    id: 'home',
    to: APP_PATHS.HOME,
    icon: House,
    tone: FEATURE_TONES.NEUTRAL,
    title: () => m['site.state.homeTitle'](),
    line: () => m['site.state.homeLine'](),
  },
  {
    id: 'docs',
    to: APP_PATHS.DOCS,
    icon: BookOpenText,
    tone: FEATURE_TONES.BLUE,
    title: () => m['site.state.docsTitle'](),
    line: () => m['site.state.docsLine'](),
  },
  {
    id: 'status',
    to: STATUS_PAGE_URL || APP_PATHS.STATUS,
    icon: Pulse,
    tone: FEATURE_TONES.GREEN,
    title: () => m['site.state.statusTitle'](),
    line: () => m['site.state.statusLine'](),
  },
  {
    id: 'support',
    to: APP_PATHS.SUPPORT,
    icon: Lifebuoy,
    tone: FEATURE_TONES.AMBER,
    title: () => m['site.state.supportTitle'](),
    line: () => m['site.state.supportLine'](),
  },
]

export const SITE_STATE_CELL_CLASS: string =
  'bg-background hover:bg-card focus-visible:bg-card relative flex min-w-0 flex-col gap-1.5 overflow-hidden px-6 py-8 no-underline outline-none transition-hover sm:px-8 lg:first:pl-16 lg:last:pr-16'

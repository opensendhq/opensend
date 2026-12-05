import type { HomepageFact } from '@/types/interfaces/homepage'
import { BracketsCurly, Key, ListMagnifyingGlass, Play } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'

export const HOMEPAGE_HOOKS_PATH: string = fillPath(APP_PATHS.FEATURE, { feature: 'webhooks' })

export const HOMEPAGE_HOOKS_SLOT_CLASS: string = 'min-h-[25rem]'

export const HOMEPAGE_DEVELOPER_FACTS: HomepageFact[] = [
  {
    id: 'keys',
    icon: Key,
    title: () => m['homepage.developers.keysTitle'](),
    line: () => m['homepage.developers.keysLine'](),
  },
  {
    id: 'logs',
    icon: ListMagnifyingGlass,
    title: () => m['homepage.developers.logsTitle'](),
    line: () => m['homepage.developers.logsLine'](),
  },
  {
    id: 'try',
    icon: Play,
    title: () => m['homepage.developers.tryTitle'](),
    line: () => m['homepage.developers.tryLine'](),
  },
  {
    id: 'openapi',
    icon: BracketsCurly,
    title: () => m['homepage.developers.openApiTitle'](),
    line: () => m['homepage.developers.openApiLine'](),
  },
]

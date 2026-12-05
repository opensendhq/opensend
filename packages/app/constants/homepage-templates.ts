import type { HomepageFact } from '@/types/interfaces/homepage'
import { At, ClockCounterClockwise, Copy, ShieldCheck } from '@phosphor-icons/react'
import { APP_PATHS } from '@repo/api/constants/app-paths'
import { fillPath } from '@repo/api/constants/paths'
import { m } from '@repo/messages/paraglide/messages'

export const HOMEPAGE_TEMPLATES_PATH: string = fillPath(APP_PATHS.FEATURE, { feature: 'templates' })

export const HOMEPAGE_TEMPLATES_SLOT_CLASS: string = 'min-h-[40rem]'

export const HOMEPAGE_TEMPLATES_GRID_CLASS: string = 'grid min-w-0 gap-x-5 gap-y-7 sm:grid-cols-2'

export const HOMEPAGE_TEMPLATE_FACTS: HomepageFact[] = [
  {
    id: 'variables',
    icon: ShieldCheck,
    title: () => m['homepage.templates.variablesTitle'](),
    line: () => m['homepage.templates.variablesLine'](),
  },
  {
    id: 'copies',
    icon: Copy,
    title: () => m['homepage.templates.copiesTitle'](),
    line: () => m['homepage.templates.copiesLine'](),
  },
  {
    id: 'versions',
    icon: ClockCounterClockwise,
    title: () => m['homepage.templates.versionsTitle'](),
    line: () => m['homepage.templates.versionsLine'](),
  },
  {
    id: 'alias',
    icon: At,
    title: () => m['homepage.templates.aliasTitle'](),
    line: () => m['homepage.templates.aliasLine'](),
  },
]

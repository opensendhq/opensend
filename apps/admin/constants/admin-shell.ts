import { ADMIN_NAV_GROUP, ADMIN_NAV_IDS } from '@/constants/admin'
import { HouseSimple } from '@phosphor-icons/react'
import { ADMIN_APP_PATHS } from '@repo/api/constants/admin-app-paths'
import { m } from '@repo/messages/paraglide/messages'
import type { ShellNavGroupData } from '@repo/ui/types/interfaces/shell'

export const ADMIN_NAV = (): ShellNavGroupData[] => [
  {
    id: ADMIN_NAV_GROUP,
    items: [
      {
        id: ADMIN_NAV_IDS.OVERVIEW,
        label: m['admin.nav.overview'](),
        icon: HouseSimple,
        href: ADMIN_APP_PATHS.HOME,
      },
    ],
  },
]

import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import { DASHBOARD_LIST_PARAMS } from '@/constants/list-params'
import type { DashboardDomainTabs } from '@/types/interfaces/dashboard-dns'
import type { DashboardDomainTab } from '@/types/types/dashboard-dns'
import { ClockCounterClockwise, GearSix, Globe } from '@phosphor-icons/react'
import { m } from '@repo/messages/paraglide/messages'
import type { PageTabItem } from '@repo/ui/types/types/ui'

export const DASHBOARD_DOMAIN_TABS: DashboardDomainTabs = {
  DNS: 'dns',
  SETTINGS: 'settings',
  HISTORY: 'history',
}

export const dashboardDomainTabPath = (id: string, tab: DashboardDomainTab): string =>
  tab === DASHBOARD_DOMAIN_TABS.DNS
    ? dashboardPath(DASHBOARD_SCREENS.DOMAIN, id)
    : `${dashboardPath(DASHBOARD_SCREENS.DOMAIN, id)}?${DASHBOARD_LIST_PARAMS.TAB}=${tab}`

const linked = (id: string, tab: DashboardDomainTab): string | undefined =>
  id ? dashboardDomainTabPath(id, tab) : undefined

export const dashboardDomainTabItems = (id: string): PageTabItem<DashboardDomainTab>[] => [
  {
    value: DASHBOARD_DOMAIN_TABS.DNS,
    label: m['dashboard.domainTabs.dns'](),
    icon: Globe,
    href: linked(id, DASHBOARD_DOMAIN_TABS.DNS),
  },
  {
    value: DASHBOARD_DOMAIN_TABS.SETTINGS,
    label: m['dashboard.domainTabs.settings'](),
    icon: GearSix,
    href: linked(id, DASHBOARD_DOMAIN_TABS.SETTINGS),
  },
  {
    value: DASHBOARD_DOMAIN_TABS.HISTORY,
    label: m['dashboard.domain.history'](),
    icon: ClockCounterClockwise,
    href: linked(id, DASHBOARD_DOMAIN_TABS.HISTORY),
  },
]

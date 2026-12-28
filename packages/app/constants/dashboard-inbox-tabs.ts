import { DASHBOARD_INBOX_TAB_PARAM, DASHBOARD_INBOX_TABS } from '@/constants/dashboard-tabs'
import { DASHBOARD_SCREENS, dashboardPath } from '@/constants/dashboard'
import type { DashboardInboxTab } from '@/types/types/dashboard-inboxes'
import { m } from '@repo/messages/paraglide/messages'
import type { PageTabItem } from '@repo/ui/types/types/ui'
import { ChatsCircle, GearSix, NotePencil, Robot, Tag } from '@phosphor-icons/react'

export const dashboardInboxPath = (
  id: string,
  tab: DashboardInboxTab = DASHBOARD_INBOX_TABS.THREADS,
): string => {
  const path = dashboardPath(DASHBOARD_SCREENS.INBOX, id)
  return tab === DASHBOARD_INBOX_TABS.THREADS
    ? path
    : `${path}?${DASHBOARD_INBOX_TAB_PARAM}=${tab}`
}

export const dashboardInboxTabItems = (id: string): PageTabItem<DashboardInboxTab>[] => [
  {
    value: DASHBOARD_INBOX_TABS.THREADS,
    label: m['dashboard.inbox.tabs.threads'](),
    icon: ChatsCircle,
    href: dashboardInboxPath(id),
  },
  {
    value: DASHBOARD_INBOX_TABS.DRAFTS,
    label: m['dashboard.inbox.tabs.drafts'](),
    icon: NotePencil,
    href: dashboardInboxPath(id, DASHBOARD_INBOX_TABS.DRAFTS),
  },
  {
    value: DASHBOARD_INBOX_TABS.AGENT,
    label: m['dashboard.inbox.tabs.agent'](),
    icon: Robot,
    href: dashboardInboxPath(id, DASHBOARD_INBOX_TABS.AGENT),
  },
  {
    value: DASHBOARD_INBOX_TABS.LABELS,
    label: m['dashboard.inbox.tabs.labels'](),
    icon: Tag,
    href: dashboardInboxPath(id, DASHBOARD_INBOX_TABS.LABELS),
  },
  {
    value: DASHBOARD_INBOX_TABS.SETTINGS,
    label: m['dashboard.inbox.tabs.settings'](),
    icon: GearSix,
    href: dashboardInboxPath(id, DASHBOARD_INBOX_TABS.SETTINGS),
  },
]

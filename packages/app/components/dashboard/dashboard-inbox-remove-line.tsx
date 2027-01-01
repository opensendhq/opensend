import { useDashboardServerWay } from '@/hooks/use-dashboard-server-way'
import { m } from '@repo/messages/paraglide/messages'

export function DashboardInboxRemoveLine() {
  const writer = useDashboardServerWay()?.writer ?? null
  return writer === null
    ? m['dashboard.inboxes.deleteWarning']()
    : m['dashboard.inboxes.deleteWarningOwn']({ name: writer })
}

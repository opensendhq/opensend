import { DASHBOARD_INBOX_TAB_PARAM, DASHBOARD_INBOX_TABS } from '@/constants/dashboard-tabs'
import { DashboardInboxSettings } from '@/components/dashboard/dashboard-inbox-settings'
import { DashboardInboxThreads } from '@/components/dashboard/dashboard-inbox-threads'
import { DashboardInboxDrafts } from '@/components/dashboard/dashboard-inbox-drafts'
import { DashboardInboxLabels } from '@/components/dashboard/dashboard-inbox-labels'
import { DashboardInboxAgent } from '@/components/dashboard/dashboard-inbox-agent'
import { useParams, useSearchParams } from 'react-router'

export function DashboardInbox() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const tab = params.get(DASHBOARD_INBOX_TAB_PARAM)

  if (tab === DASHBOARD_INBOX_TABS.DRAFTS) return <DashboardInboxDrafts key={id} />
  if (tab === DASHBOARD_INBOX_TABS.AGENT) return <DashboardInboxAgent key={id} />
  if (tab === DASHBOARD_INBOX_TABS.LABELS) return <DashboardInboxLabels key={id} />
  if (tab === DASHBOARD_INBOX_TABS.SETTINGS) return <DashboardInboxSettings key={id} />
  return <DashboardInboxThreads key={id} />
}

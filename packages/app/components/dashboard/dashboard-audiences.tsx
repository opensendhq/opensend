import { DASHBOARD_PEOPLE_TAB_PARAM, DASHBOARD_PEOPLE_TABS } from '@/constants/dashboard-people'
import { DashboardContactProperties } from '@/components/dashboard/dashboard-contact-properties'
import { DashboardAudienceList } from '@/components/dashboard/dashboard-audience-list'
import { DashboardContacts } from '@/components/dashboard/dashboard-contacts'
import { DashboardTopics } from '@/components/dashboard/dashboard-topics'
import { useSearchParams } from 'react-router'

export function DashboardAudiences() {
  const [params] = useSearchParams()
  const tab = params.get(DASHBOARD_PEOPLE_TAB_PARAM)

  if (tab === DASHBOARD_PEOPLE_TABS.CONTACTS) return <DashboardContacts />
  if (tab === DASHBOARD_PEOPLE_TABS.TOPICS) return <DashboardTopics />
  if (tab === DASHBOARD_PEOPLE_TABS.PROPERTIES) return <DashboardContactProperties />
  return <DashboardAudienceList />
}

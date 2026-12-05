import type { DashboardPeopleTab } from '@/types/types/dashboard-people'

export interface DashboardPeopleTabs {
  AUDIENCES: 'audiences'
  CONTACTS: 'contacts'
  TOPICS: 'topics'
  PROPERTIES: 'properties'
}

export interface DashboardTopicItem {
  id: string
  name: string
  description: string
  start: string
  seen: string
  added: string
}

export interface DashboardPropertyItem {
  id: string
  key: string
  type: string
  fallback: string
  added: string
}

export interface DashboardRecordEditProps {
  id: string | null
  onClose: () => void
}

export interface DashboardPeopleTabsProps {
  value: DashboardPeopleTab
}

export interface DashboardContactSheetProps {
  contactId: string | null
  onClose: () => void
}

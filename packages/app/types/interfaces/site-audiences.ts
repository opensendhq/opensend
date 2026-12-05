import type { DashboardPeopleTab } from '@/types/types/dashboard-people'
import type {
  DashboardTopicChoice,
  DashboardTopicVisibility,
} from '@repo/api/types/types/dashboard-people'

export interface SiteAudiencesTopic {
  id: string
  name: string
  description: string
  start: DashboardTopicChoice
  seen: DashboardTopicVisibility
  on: boolean
  daysAgo: number
}

export interface SiteAudiencesLeaveSteps {
  ASK: 'ask'
  DONE: 'done'
  TOPICS: 'topics'
}

export interface SiteAudiencesListProps {
  tab: DashboardPeopleTab
}

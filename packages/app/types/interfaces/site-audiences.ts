import type { DashboardPeopleTab } from '@/types/types/dashboard-people'
import type {
  SiteAudiencesLeaveStep,
  SiteUnsubscribePart,
} from '@/types/types/site-audiences'
import type {
  DashboardTopicChoice,
  DashboardTopicVisibility,
} from '@repo/api/types/types/dashboard-people'
import type { ReactNode } from 'react'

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

export interface SiteUnsubscribeParts {
  CONFIRM: 'unsubscribe-confirm'
  DONE: 'unsubscribe-done'
  REASON: 'unsubscribe-reason'
  AGAIN: 'unsubscribe-again'
  TOPICS: 'unsubscribe-topics'
  ALL: 'unsubscribe-all'
}

export interface SiteUnsubscribePageProps {
  step: SiteAudiencesLeaveStep
  wrap?: (part: SiteUnsubscribePart, node: ReactNode) => ReactNode
  steady?: boolean
}

export interface SiteAudiencesListProps {
  tab: DashboardPeopleTab
}
